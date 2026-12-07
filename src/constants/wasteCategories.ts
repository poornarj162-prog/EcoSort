import type { WasteCategory } from '../types/waste';

export interface CategoryMeta {
  category: WasteCategory;
  colorLabel: string;
  binName: string;
  chartColor: string;
  textColor: string;
  surfaceBg: string;
  borderColor: string;
  shortDesc: string;
  disposalMethod: string;
  recyclingTip: string;
  acceptedExamples: string[];
  avoidExamples: string[];
}

export const WASTE_CATEGORIES: Record<WasteCategory, CategoryMeta> = {
  Paper: {
    category: 'Paper',
    colorLabel: 'Blue',
    binName: 'Blue Recycling Bin — Paper & Cardboard',
    chartColor: '#2563eb',
    textColor: 'text-blue-800',
    surfaceBg: 'bg-blue-50/80',
    borderColor: 'border-blue-200',
    shortDesc: 'Clean, dry paper handouts, notebooks, and flattened cardboard.',
    disposalMethod: 'Place flat and dry into the Blue Paper Recycling bin.',
    recyclingTip: 'Remove metal spiral coils or plastic covers before recycling clean paper.',
    acceptedExamples: ['Lecture handouts & notebooks', 'Paper bags & folders', 'Corrugated cardboard sleeves'],
    avoidExamples: ['Greasy pizza boxes', 'Used tissues & wet paper towels', 'Waxed or plastic-lined cups'],
  },
  Plastic: {
    category: 'Plastic',
    colorLabel: 'Yellow',
    binName: 'Yellow Recycling Bin — Clean Plastics',
    chartColor: '#eab308',
    textColor: 'text-yellow-800',
    surfaceBg: 'bg-yellow-50/85',
    borderColor: 'border-yellow-300',
    shortDesc: 'Rinsed rigid PET bottles, HDPE jugs, and clean plastic containers.',
    disposalMethod: 'Empty all liquid and place into the Yellow Plastics Recycling bin.',
    recyclingTip: 'Re-attach the plastic cap after emptying so small caps are not lost at sorting.',
    acceptedExamples: ['Empty PET water & soda bottles', 'HDPE beverage jugs', 'Clean rigid food tubs'],
    avoidExamples: ['Chip bags & crinkly candy wrappers', 'Styrofoam takeout clamshells', 'Plastic straws & dirty film'],
  },
  Metal: {
    category: 'Metal',
    colorLabel: 'Grey',
    binName: 'Grey Recycling Bin — Metal & Aluminum',
    chartColor: '#64748b',
    textColor: 'text-slate-700',
    surfaceBg: 'bg-slate-100/90',
    borderColor: 'border-slate-300',
    shortDesc: 'Aluminum beverage cans, tin food cans, and clean aluminum foil.',
    disposalMethod: 'Drain liquid, rinse briefly if sticky, and drop in the Grey Metal bin.',
    recyclingTip: 'Keep cans uncrushed when possible so automated optical sorters detect them reliably.',
    acceptedExamples: ['Aluminum soda & energy cans', 'Clean balled aluminum foil', 'Steel/tin food cans & metal lids'],
    avoidExamples: ['Aerosol cans with pressurized residue', 'Batteries & electronics', 'Heavily food-encrusted foil'],
  },
  'Organic Waste': {
    category: 'Organic Waste',
    colorLabel: 'Green',
    binName: 'Green Compost Bin — Organics & Food Scraps',
    chartColor: '#16a34a',
    textColor: 'text-emerald-800',
    surfaceBg: 'bg-emerald-50/85',
    borderColor: 'border-emerald-200',
    shortDesc: 'Fruit peels, apple cores, coffee grounds, and natural plant scraps.',
    disposalMethod: 'Deposit food scraps directly into the Green Compost & Organics bin.',
    recyclingTip: 'Peel off glossy plastic produce stickers before composting fruit cores or peels.',
    acceptedExamples: ['Apple cores & banana peels', 'Coffee grounds & paper tea bags', 'Uncoated food-soiled napkins'],
    avoidExamples: ['Plastic produce stickers', 'Dairy/meat if campus bins restrict', 'Compostable-looking plastic bags without certification'],
  },
  'General Waste': {
    category: 'General Waste',
    colorLabel: 'Neutral Grey',
    binName: 'Neutral Grey Landfill Bin — General Waste',
    chartColor: '#3f3f46',
    textColor: 'text-neutral-800',
    surfaceBg: 'bg-neutral-100/90',
    borderColor: 'border-neutral-300',
    shortDesc: 'Multi-layer snack wrappers, used tissues, and non-recyclable items.',
    disposalMethod: 'Dispose in the Neutral Grey General Waste bin to avoid contaminating recyclables.',
    recyclingTip: 'Never place batteries, markers, or electronics in general trash; use e-waste drop-offs.',
    acceptedExamples: ['Foil-lined snack & chip bags', 'Used tissues & sanitary wipes', 'Broken plastic pens & styrofoam'],
    avoidExamples: ['Clean bottles or cans', 'Rechargeable batteries (use campus e-waste drop)', 'Clean dry lecture paper'],
  },
};

export const CATEGORY_LIST: WasteCategory[] = [
  'Paper',
  'Plastic',
  'Metal',
  'Organic Waste',
  'General Waste',
];

export interface EcoTip {
  id: string;
  title: string;
  category: WasteCategory | 'Campus Habit';
  summary: string;
  impactNote: string;
}

export const ECO_TIPS: EcoTip[] = [
  {
    id: 'tip-empty-bottles',
    title: 'Empty and quickly rinse bottles before binning',
    category: 'Plastic',
    summary:
      'Leftover soda or iced coffee inside a plastic bottle leaks onto clean lecture paper in single-stream bins, turning an entire batch of recyclable paper into landfill waste.',
    impactNote: 'Prevents liquid contamination across shared classroom bins.',
  },
  {
    id: 'tip-coffee-cups',
    title: 'Separate paper sleeves from lined coffee cups',
    category: 'Paper',
    summary:
      'Most disposable campus coffee cups have a thin polyethylene moisture lining and belong in General Waste, while the corrugated cardboard sleeve and clean plastic lid can often be sorted separately.',
    impactNote: 'Reduces hidden plastic contamination in paper mills.',
  },
  {
    id: 'tip-snack-wrappers',
    title: 'Keep shiny chip bags out of plastic recycling',
    category: 'General Waste',
    summary:
      'Foil-lined snack wrappers combine aluminum and polypropylene film in bonded layers that standard campus sorting machinery cannot separate.',
    impactNote: 'Stops flexible film from jamming sorting rollers.',
  },
  {
    id: 'tip-aluminum-cans',
    title: 'Do not crush cans flat if your campus uses optical sorters',
    category: 'Metal',
    summary:
      'Optical and eddy-current sensors recognize intact cylinder shapes reliably. Flattened cans can be misread as flat paper sheets on fast conveyor belts.',
    impactNote: 'Improves automated metal recovery accuracy.',
  },
  {
    id: 'tip-greasy-boxes',
    title: 'Tear off clean pizza box lids for paper recycling',
    category: 'Organic Waste',
    summary:
      'Oil and melted cheese bond with paper fibers and weaken recycled pulp. Recycle the clean top lid with Paper and compost or discard the grease-soaked bottom half.',
    impactNote: 'Saves usable cardboard fibers during club events.',
  },
  {
    id: 'tip-stationery',
    title: 'Never toss batteries or markers into general trash',
    category: 'Campus Habit',
    summary:
      'Spent whiteboard markers, correction fluid bottles, and AA batteries from clickers should go to dedicated campus e-waste or lab collection boxes rather than classroom bins.',
    impactNote: 'Keeps heavy metals and solvents out of municipal landfills.',
  },
  {
    id: 'tip-fruit-stickers',
    title: 'Peel off produce stickers before composting fruit',
    category: 'Organic Waste',
    summary:
      'Tiny glossy PLU stickers on apples and bananas are made of plastic vinyl that does not break down in campus compost piles.',
    impactNote: 'Produces cleaner, microplastic-free campus compost.',
  },
];

export function getDailyEcoTip(): EcoTip {
  const now = new Date();
  const dayOfYear = Math.floor(
    (now.getTime() - new Date(now.getFullYear(), 0, 0).getTime()) / 86_400_000,
  );
  return ECO_TIPS[dayOfYear % ECO_TIPS.length];
}
