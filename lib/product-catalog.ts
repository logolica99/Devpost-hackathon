export interface Product {
  id: string;
  name: string;
  brand: string;
  category: 'moisturizer' | 'serum' | 'cleanser' | 'sunscreen' | 'toner' | 'mask' | 'eye-cream' | 'foundation' | 'lipstick' | 'blush';
  concern: string[];
  price: number;
  imageUrl: string;
  description: string;
  rating: number;
}

export const PRODUCT_CATALOG: Product[] = [
  { id: 'p1', name: 'Hydra Boost Moisturizer', brand: 'CeraVe', category: 'moisturizer', concern: ['dryness', 'dehydration', 'hydration'], price: 18.99, imageUrl: 'https://images.unsplash.com/photo-1570194065650-d99fb4bedf0a?w=300', description: 'Lightweight gel-cream with hyaluronic acid', rating: 4.7 },
  { id: 'p2', name: 'Retinol Renewal Serum', brand: 'The Ordinary', category: 'serum', concern: ['aging', 'fine lines', 'wrinkles', 'texture'], price: 12.50, imageUrl: 'https://images.unsplash.com/photo-1608248597279-f99d160bfcbc?w=300', description: '0.2% retinol in a squalane base', rating: 4.5 },
  { id: 'p3', name: 'Vitamin C Brightening Serum', brand: 'Skinceuticals', category: 'serum', concern: ['hyperpigmentation', 'dark spots', 'dullness', 'uneven tone'], price: 35.00, imageUrl: 'https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=300', description: '15% pure vitamin C for radiance', rating: 4.8 },
  { id: 'p4', name: 'Gentle Foam Cleanser', brand: 'La Roche-Posay', category: 'cleanser', concern: ['sensitivity', 'acne', 'oiliness'], price: 15.00, imageUrl: 'https://images.unsplash.com/photo-1556228578-0d85b1a4d571?w=300', description: 'pH-balanced foaming cleanser for sensitive skin', rating: 4.6 },
  { id: 'p5', name: 'SPF 50 Tinted Sunscreen', brand: 'EltaMD', category: 'sunscreen', concern: ['sun damage', 'aging', 'hyperpigmentation'], price: 39.00, imageUrl: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=300', description: 'Broad-spectrum mineral SPF with zinc oxide', rating: 4.9 },
  { id: 'p6', name: 'Niacinamide 10% Serum', brand: 'The Ordinary', category: 'serum', concern: ['enlarged pores', 'oiliness', 'uneven tone', 'acne'], price: 8.90, imageUrl: 'https://images.unsplash.com/photo-1614159689936-f2e97e8e9a4e?w=300', description: 'High-strength niacinamide to minimize pores', rating: 4.4 },
  { id: 'p7', name: 'Hyaluronic Acid Toner', brand: 'Pyunkang Yul', category: 'toner', concern: ['dryness', 'dehydration', 'hydration'], price: 22.00, imageUrl: 'https://images.unsplash.com/photo-1608571423902-eed4a5ad8108?w=300', description: 'Multi-weight HA for deep hydration layers', rating: 4.6 },
  { id: 'p8', name: 'Glycolic Acid Exfoliating Toner', brand: 'Paula\'s Choice', category: 'toner', concern: ['texture', 'dullness', 'clogged pores', 'dark spots'], price: 30.00, imageUrl: 'https://images.unsplash.com/photo-1609587312208-cea54be969e7?w=300', description: '7% glycolic acid for smooth, bright skin', rating: 4.7 },
  { id: 'p9', name: 'Centella Calming Mask', brand: 'Dr. Jart+', category: 'mask', concern: ['redness', 'sensitivity', 'inflammation'], price: 12.00, imageUrl: 'https://images.unsplash.com/photo-1519415510236-718bdfcd89c8?w=300', description: 'Soothing sheet mask with cica complex', rating: 4.5 },
  { id: 'p10', name: 'Peptide Eye Cream', brand: 'RoC', category: 'eye-cream', concern: ['aging', 'dark circles', 'puffiness', 'fine lines'], price: 24.00, imageUrl: 'https://images.unsplash.com/photo-1621784563330-caee0b138a00?w=300', description: 'Retinol + peptide formula for the eye area', rating: 4.3 },
  { id: 'p11', name: 'Salicylic Acid Cleanser', brand: 'Neutrogena', category: 'cleanser', concern: ['acne', 'blackheads', 'oiliness'], price: 11.00, imageUrl: 'https://images.unsplash.com/photo-1556228720-195a672e8a03?w=300', description: '2% salicylic acid to clear and prevent breakouts', rating: 4.4 },
  { id: 'p12', name: 'Ceramide Barrier Cream', brand: 'CeraVe', category: 'moisturizer', concern: ['dryness', 'eczema', 'sensitivity', 'barrier damage'], price: 16.00, imageUrl: 'https://images.unsplash.com/photo-1570194065650-d99fb4bedf0a?w=300', description: '3 essential ceramides to restore skin barrier', rating: 4.8 },
  { id: 'p13', name: 'Azelaic Acid Suspension', brand: 'The Ordinary', category: 'serum', concern: ['redness', 'acne', 'hyperpigmentation', 'rosacea'], price: 9.90, imageUrl: 'https://images.unsplash.com/photo-1608248597279-f99d160bfcbc?w=300', description: '10% azelaic acid for bright, even skin', rating: 4.3 },
  { id: 'p14', name: 'Snail Mucin Essence', brand: 'COSRX', category: 'serum', concern: ['texture', 'scars', 'dryness', 'aging'], price: 25.00, imageUrl: 'https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=300', description: '96% snail secretion filtrate essence', rating: 4.7 },
  { id: 'p15', name: 'Watermelon Glow Sleeping Mask', brand: 'Glow Recipe', category: 'mask', concern: ['dullness', 'dryness', 'uneven tone'], price: 45.00, imageUrl: 'https://images.unsplash.com/photo-1519415510236-718bdfcd89c8?w=300', description: 'Overnight brightening mask with AHA', rating: 4.6 },
  { id: 'p16', name: 'Mineral SPF 30 Oil-Free', brand: 'Supergoop', category: 'sunscreen', concern: ['oiliness', 'sun damage', 'acne'], price: 34.00, imageUrl: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=300', description: 'Invisible zinc sunscreen, no white cast', rating: 4.5 },
  { id: 'p17', name: 'Tranexamic Acid Serum', brand: 'Good Molecules', category: 'serum', concern: ['hyperpigmentation', 'dark spots', 'melasma'], price: 14.00, imageUrl: 'https://images.unsplash.com/photo-1614159689936-f2e97e8e9a4e?w=300', description: '5% tranexamic acid for stubborn dark spots', rating: 4.4 },
  { id: 'p18', name: 'Firming Collagen Serum', brand: 'Olay', category: 'serum', concern: ['aging', 'sagging', 'fine lines', 'wrinkles'], price: 29.99, imageUrl: 'https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=300', description: 'Collagen peptides + vitamin B3 for firm skin', rating: 4.3 },
  { id: 'p19', name: 'Squalane Cleanser Balm', brand: 'Biossance', category: 'cleanser', concern: ['dryness', 'sensitivity', 'aging'], price: 28.00, imageUrl: 'https://images.unsplash.com/photo-1556228578-0d85b1a4d571?w=300', description: 'Oil-to-milk cleanser that never strips', rating: 4.7 },
  { id: 'p20', name: 'BHA Pore Exfoliant', brand: 'Paula\'s Choice', category: 'toner', concern: ['enlarged pores', 'blackheads', 'oiliness', 'texture'], price: 30.00, imageUrl: 'https://images.unsplash.com/photo-1609587312208-cea54be969e7?w=300', description: '2% BHA liquid exfoliant, cult classic', rating: 4.9 },
  { id: 'p21', name: 'Nourishing Squalane Oil', brand: 'The Inkey List', category: 'serum', concern: ['dryness', 'aging', 'sensitivity'], price: 13.99, imageUrl: 'https://images.unsplash.com/photo-1614159689936-f2e97e8e9a4e?w=300', description: '100% plant-derived squalane facial oil', rating: 4.5 },
  { id: 'p22', name: 'Aloe Vera Gel Moisturizer', brand: 'Belif', category: 'moisturizer', concern: ['oiliness', 'sensitivity', 'redness'], price: 38.00, imageUrl: 'https://images.unsplash.com/photo-1570194065650-d99fb4bedf0a?w=300', description: 'Ultra-light gel moisturizer with aloe', rating: 4.4 },
  { id: 'p23', name: 'Peptide Serum Complex', brand: 'Buffet by The Ordinary', category: 'serum', concern: ['aging', 'fine lines', 'texture', 'dullness'], price: 14.80, imageUrl: 'https://images.unsplash.com/photo-1608248597279-f99d160bfcbc?w=300', description: 'Multi-peptide serum targeting multiple aging signs', rating: 4.6 },
  { id: 'p24', name: 'Rose Hip Brightening Oil', brand: 'Trilogy', category: 'serum', concern: ['hyperpigmentation', 'scars', 'aging', 'dryness'], price: 35.00, imageUrl: 'https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=300', description: 'Certified organic rosehip oil, rich in vitamin C', rating: 4.5 },
  { id: 'p25', name: 'Clay Detox Mask', brand: 'Aztec Secret', category: 'mask', concern: ['oiliness', 'acne', 'enlarged pores', 'clogged pores'], price: 10.00, imageUrl: 'https://images.unsplash.com/photo-1519415510236-718bdfcd89c8?w=300', description: '100% natural calcium bentonite clay mask', rating: 4.6 },
  { id: 'p26', name: 'Depuffing Eye Serum', brand: 'Kiehl\'s', category: 'eye-cream', concern: ['puffiness', 'dark circles', 'aging'], price: 52.00, imageUrl: 'https://images.unsplash.com/photo-1621784563330-caee0b138a00?w=300', description: 'Caffeine + peptide formula to wake up eyes', rating: 4.4 },
  { id: 'p27', name: 'Probiotic Barrier Serum', brand: 'Tula', category: 'serum', concern: ['sensitivity', 'redness', 'inflammation', 'barrier damage'], price: 54.00, imageUrl: 'https://images.unsplash.com/photo-1614159689936-f2e97e8e9a4e?w=300', description: 'Probiotic blend to strengthen the microbiome', rating: 4.5 },
  { id: 'p28', name: 'Micellar Water Cleanser', brand: 'Bioderma', category: 'cleanser', concern: ['sensitivity', 'dryness', 'makeup'], price: 14.99, imageUrl: 'https://images.unsplash.com/photo-1556228578-0d85b1a4d571?w=300', description: 'Gentle micellar formula, no rinse needed', rating: 4.8 },
  { id: 'p29', name: 'Phyto-Retinol Serum', brand: 'Youth to the People', category: 'serum', concern: ['aging', 'texture', 'fine lines'], price: 38.00, imageUrl: 'https://images.unsplash.com/photo-1608248597279-f99d160bfcbc?w=300', description: 'Bakuchiol + plant retinol alternative', rating: 4.4 },
  { id: 'p30', name: 'Glow Drops Illuminating Serum', brand: 'Charlotte Tilbury', category: 'serum', concern: ['dullness', 'uneven tone', 'aging'], price: 65.00, imageUrl: 'https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=300', description: 'Hyaluronic acid + pink light technology', rating: 4.7 },
];

export function getProductsByConcerns(concerns: string[], max = 9): Product[] {
  const normalizedConcerns = concerns.map(c => c.toLowerCase());
  const scored = PRODUCT_CATALOG.map(p => {
    const score = p.concern.filter(c =>
      normalizedConcerns.some(nc => nc.includes(c) || c.includes(nc))
    ).length;
    return { product: p, score };
  });
  return scored
    .filter(s => s.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, max)
    .map(s => s.product);
}
