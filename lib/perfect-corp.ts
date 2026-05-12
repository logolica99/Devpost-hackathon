import { getChaosState } from './chaos-config';

const BASE_URL = 'https://api.perfectcorp.com/s2s/v1';
const POLL_INTERVAL_MS = 2000;
const POLL_TIMEOUT_MS = 30_000;

export class PerfectCorpTimeoutError extends Error {
  constructor() { super('Perfect Corp task timed out after 30s'); }
}

export class PerfectCorpChaosError extends Error {
  constructor() { super('CHAOS_INJECTED: Perfect Corp disabled'); }
}

function authHeaders() {
  return {
    Authorization: `Bearer ${process.env.PERFECT_CORP_API_KEY}`,
    'Content-Type': 'application/json',
  };
}

async function submitTask(endpoint: string, body: unknown): Promise<string> {
  if (getChaosState('perfectcorp')) throw new PerfectCorpChaosError();

  const res = await fetch(`${BASE_URL}/task/async/${endpoint}`, {
    method: 'POST',
    headers: authHeaders(),
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error(`Perfect Corp submit error ${res.status}`);
  const json = await res.json();
  const taskId: string = json.task_id ?? json.data?.task_id;
  if (!taskId) throw new Error('No task_id in Perfect Corp response');
  return taskId;
}

async function pollTask(taskId: string): Promise<unknown> {
  const deadline = Date.now() + POLL_TIMEOUT_MS;
  while (Date.now() < deadline) {
    await new Promise(r => setTimeout(r, POLL_INTERVAL_MS));
    const res = await fetch(`${BASE_URL}/task/${taskId}`, { headers: authHeaders() });
    if (!res.ok) throw new Error(`Perfect Corp poll error ${res.status}`);
    const json = await res.json();
    const status: string = json.status ?? json.data?.status;
    if (status === 'done' || status === 'success' || status === 'completed') {
      return json.data ?? json;
    }
    if (status === 'failed' || status === 'error') {
      throw new Error(`Perfect Corp task failed: ${JSON.stringify(json)}`);
    }
  }
  throw new PerfectCorpTimeoutError();
}

export async function perfectCorpTask(endpoint: string, body: unknown): Promise<unknown> {
  const taskId = await submitTask(endpoint, body);
  return pollTask(taskId);
}

// ─── Convenience wrappers ────────────────────────────────────────────────────

export async function analyzeSkin(imageBase64: string) {
  return perfectCorpTask('detect_skin_feature', { image: { data: imageBase64 } });
}

export async function detectFaceAttributes(imageBase64: string) {
  return perfectCorpTask('detect_attribute', { image: { data: imageBase64 } });
}

export async function generateImage(prompt: string, style = 'realistic') {
  return perfectCorpTask('gen_image', { prompt, style });
}

export async function virtualTryOnClothing(personBase64: string, clothingBase64: string) {
  return perfectCorpTask('gen_vto_clothing', {
    person_image: { data: personBase64 },
    clothing_image: { data: clothingBase64 },
  });
}

export async function virtualTryOnMakeup(personBase64: string, skuList: object[]) {
  return perfectCorpTask('gen_vto_makeup', {
    person_image: { data: personBase64 },
    sku_list: skuList,
  });
}
