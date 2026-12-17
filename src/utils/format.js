export function formatPriceINR(price) {
  const num = Number(price) || 0;
  if (num >= 10000000) {
    return `₹${(num / 10000000).toFixed(2)} Cr`;
  }
  if (num >= 100000) {
    return `₹${(num / 100000).toFixed(1)} L`;
  }
  return `₹${num.toLocaleString('en-IN')}`;
}

export function formatPricePerSqFt(price, areaSqFt) {
  if (!price || !areaSqFt) return '—';
  const rate = Math.round(Number(price) / Number(areaSqFt));
  return `₹${rate.toLocaleString('en-IN')}/sq.ft.`;
}

export const IMAGE_PRESETS = [
  { label: 'Sunlit Bandra Balcony (2 BHK)', url: '/images/flat-bandra-2bhk.jpg' },
  { label: 'Lakeview Modern Living (1 BHK)', url: '/images/flat-powai-1bhk.jpg' },
  { label: 'Sea-Facing Sky Residence (3 BHK)', url: '/images/flat-worli-3bhk.jpg' },
  { label: 'Minimalist Modular Home (1 BHK)', url: '/images/flat-andheri-1bhk.jpg' },
  { label: 'Canopy Terrace Residence (2 BHK)', url: '/images/flat-indiranagar-2bhk.jpg' },
  { label: 'Luxury Tower & Pool Courtyard', url: '/images/flat-koramangala-2bhk.jpg' },
];
