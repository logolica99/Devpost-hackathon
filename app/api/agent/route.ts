import { NextRequest, NextResponse } from 'next/server';
import Anthropic from '@anthropic-ai/sdk';
import { routeRequest, type LLMTier } from '@/lib/llm-router';
import { getChaosState } from '@/lib/chaos-config';

export const maxDuration = 60;

const SYSTEM_PROMPT = `You are LuminaAI's beauty and style advisor — knowledgeable, warm, and concise.

You have access to these tools:
- analyze_skin: analyze the user's skin from a photo
- generate_outfit: generate outfit recommendations for an event
- create_content: generate beauty looks and content

When users ask about skin concerns, acne, moisturizing, SPF, serums, or skincare routines → call analyze_skin.
When users ask about what to wear, outfits for events, fashion, style → call generate_outfit.
When users ask about makeup looks, beauty content, Instagram looks, or GlowScript → call create_content.

Reference prior context naturally. Be encouraging and specific. Keep responses under 3 sentences unless using a tool.`;

const TOOLS: Anthropic.Tool[] = [
  {
    name: 'analyze_skin',
    description: "Analyze the user's skin from their photo to detect concerns and recommend products.",
    input_schema: { type: 'object' as const, properties: {}, required: [] },
  },
  {
    name: 'generate_outfit',
    description: 'Generate outfit recommendations for a specific event or occasion.',
    input_schema: {
      type: 'object' as const,
      properties: {
        occasion: { type: 'string', description: 'The event or occasion (e.g. business meeting, date night)' },
        weather: { type: 'string', description: 'Weather description or temperature' },
        style: { type: 'string', description: 'Preferred style aesthetic' },
      },
      required: [],
    },
  },
  {
    name: 'create_content',
    description: 'Generate beauty looks and Instagram-ready content for the user.',
    input_schema: {
      type: 'object' as const,
      properties: {
        num_looks: { type: 'number', description: 'Number of looks to generate (default 5)' },
      },
      required: [],
    },
  },
];

const TOOL_RESPONSES: Record<string, (input: Record<string, unknown>) => string> = {
  analyze_skin: () =>
    'Opening SkinSync — upload a photo at /skinsync to get your full skin analysis with personalized product recommendations and a before/after visualization.',
  generate_outfit: (input) =>
    `Opening OutfitOracle for your ${input.occasion ?? 'event'} outfit${input.weather ? ` in ${input.weather} weather` : ''}. Head to /outfitoracle to see 5 AI-generated looks and try them on virtually.`,
  create_content: (input) =>
    `Opening GlowScript to generate ${input.num_looks ?? 5} beauty looks with captions for your skin tone. Head to /glowscript to create and export your branded content carousel.`,
};

interface Message {
  role: 'user' | 'assistant';
  content: string;
}

export async function POST(req: NextRequest) {
  try {
    const { messages }: { messages: Message[] } = await req.json();
    if (!messages?.length) return NextResponse.json({ error: 'messages required' }, { status: 400 });

    const anthropicMessages: Anthropic.MessageParam[] = messages.map(m => ({
      role: m.role,
      content: m.content,
    }));

    // Try Claude first (with tool use)
    if (!getChaosState('claude') && process.env.ANTHROPIC_API_KEY) {
      try {
        const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
        const response = await client.messages.create({
          model: 'claude-sonnet-4-6',
          max_tokens: 1024,
          system: SYSTEM_PROMPT,
          tools: TOOLS,
          messages: anthropicMessages,
        });

        // Handle tool use
        if (response.stop_reason === 'tool_use') {
          const toolUseBlocks = response.content.filter(b => b.type === 'tool_use') as Anthropic.ToolUseBlock[];
          const toolResults: string[] = toolUseBlocks.map(block => {
            const handler = TOOL_RESPONSES[block.name];
            return handler ? handler(block.input as Record<string, unknown>) : `Tool ${block.name} called.`;
          });

          // Get follow-up text response
          const toolResultMessages: Anthropic.MessageParam[] = [
            ...anthropicMessages,
            { role: 'assistant', content: response.content },
            {
              role: 'user',
              content: toolUseBlocks.map((block, i) => ({
                type: 'tool_result' as const,
                tool_use_id: block.id,
                content: toolResults[i],
              })),
            },
          ];

          const followUp = await client.messages.create({
            model: 'claude-sonnet-4-6',
            max_tokens: 512,
            system: SYSTEM_PROMPT,
            messages: toolResultMessages,
          });

          const textBlock = followUp.content.find(b => b.type === 'text') as Anthropic.TextBlock | undefined;
          return NextResponse.json({
            content: textBlock?.text ?? toolResults.join('\n'),
            tier: 'claude' as LLMTier,
            toolsCalled: toolUseBlocks.map(b => b.name),
          });
        }

        const textBlock = response.content.find(b => b.type === 'text') as Anthropic.TextBlock | undefined;
        return NextResponse.json({
          content: textBlock?.text ?? '',
          tier: 'claude' as LLMTier,
          toolsCalled: [],
        });
      } catch {
        // fall through to routeRequest fallback
      }
    }

    // Fallback: routeRequest (no tool use on GPT/Ollama, but still responds)
    const lastUserMessage = messages.filter(m => m.role === 'user').at(-1)?.content ?? '';
    const { result, tier } = await routeRequest(
      lastUserMessage,
      SYSTEM_PROMPT + '\n\nNote: You are in fallback mode. Suggest the user navigate to /skinsync, /outfitoracle, or /glowscript directly for full functionality.'
    );

    return NextResponse.json({ content: result, tier, toolsCalled: [] });
  } catch (err) {
    console.error('[agent]', err);
    return NextResponse.json(
      { content: 'I\'m having trouble connecting right now. Please try again in a moment.', tier: 'cache', toolsCalled: [] },
      { status: 200 }
    );
  }
}
