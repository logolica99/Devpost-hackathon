export interface LookPreset {
  id: string;
  name: string;
  description: string;
  skuList: { sku_id: string; category: string; color_hex: string }[];
  products: string[];
}

export const LOOK_PRESETS: LookPreset[] = [
  {
    id: 'natural',
    name: 'Natural Glow',
    description: 'Effortless, skin-first beauty with a dewy finish',
    skuList: [
      { sku_id: 'nude-lip-001', category: 'lip_color', color_hex: '#C4956A' },
      { sku_id: 'blush-001', category: 'blush', color_hex: '#F4A7A0' },
      { sku_id: 'mascara-001', category: 'mascara', color_hex: '#1A1A1A' },
    ],
    products: ['Tinted moisturizer', 'Peach blush', 'Clear lip gloss', 'Mascara'],
  },
  {
    id: 'kbeauty',
    name: 'K-Beauty',
    description: 'Glass skin, coral lip, and straight brows',
    skuList: [
      { sku_id: 'coral-lip-001', category: 'lip_color', color_hex: '#FF6B6B' },
      { sku_id: 'glass-skin-001', category: 'highlighter', color_hex: '#FFE4D6' },
      { sku_id: 'straight-brow-001', category: 'brow', color_hex: '#5C3D2E' },
    ],
    products: ['Glass skin serum', 'Coral lip tint', 'Straight brow pencil', 'Setting mist'],
  },
  {
    id: 'glam',
    name: 'Full Glam',
    description: 'Bold red lip, smoky eye, and sculpted contour',
    skuList: [
      { sku_id: 'red-lip-001', category: 'lip_color', color_hex: '#B22222' },
      { sku_id: 'smoky-001', category: 'eyeshadow', color_hex: '#1A1A2E' },
      { sku_id: 'contour-001', category: 'contour', color_hex: '#8B6355' },
    ],
    products: ['Red matte lipstick', 'Smoky eyeshadow palette', 'Contour stick', 'Setting powder'],
  },
  {
    id: 'editorial',
    name: 'Editorial',
    description: 'Graphic liner, bold brow, and bare skin',
    skuList: [
      { sku_id: 'liner-001', category: 'eyeliner', color_hex: '#000000' },
      { sku_id: 'bold-brow-001', category: 'brow', color_hex: '#2C1810' },
      { sku_id: 'bare-001', category: 'lip_color', color_hex: '#C5A08A' },
    ],
    products: ['Black liquid liner', 'Bold brow pomade', 'Nude lip liner', 'Fixing spray'],
  },
  {
    id: 'bold',
    name: 'Bold & Bright',
    description: 'Purple lip, colorblock eye, highlighted cheekbone',
    skuList: [
      { sku_id: 'purple-lip-001', category: 'lip_color', color_hex: '#8B008B' },
      { sku_id: 'colorblock-001', category: 'eyeshadow', color_hex: '#4B0082' },
      { sku_id: 'highlight-001', category: 'highlighter', color_hex: '#FFD700' },
    ],
    products: ['Berry lip color', 'Purple eyeshadow', 'Gold highlighter', 'Setting spray'],
  },
];
