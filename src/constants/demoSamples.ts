import type { WasteAnalysisResponse } from '../types/waste';

export interface DemoSample {
  id: string;
  label: string;
  shortTag: string;
  imageUrl: string;
  description: string;
  predefinedResult: WasteAnalysisResponse;
}

export const DEMO_SAMPLES: DemoSample[] = [
  {
    id: 'demo-plastic-bottle',
    label: 'Clear PET Water Bottle',
    shortTag: 'Plastic · Single Item',
    imageUrl: '/src/assets/images/demo_plastic_bottle_1796573665983.jpg',
    description: 'Empty 500ml PET water bottle on a classroom desk.',
    predefinedResult: {
      status: 'classified',
      identifiedObject: 'Clear PET Plastic Water Bottle',
      wasteCategory: 'Plastic',
      confidenceEstimate: 96,
      isEstimatedConfidence: true,
      confidenceNote:
        'Demonstration example confidence score — predefined for walkthrough purposes, not a live AI prediction.',
      explanation:
        'Transparent rigid bottle molded from PET (#1) plastic with a recyclable screw cap, common in college lecture halls.',
      recommendedBin: 'Yellow Recycling Bin — Clean Plastics',
      disposalTip:
        'Ensure no water remains inside, keep the cap attached so it is not lost during sorting, and drop it into the yellow plastics bin.',
      safetyNote: '',
      detectedItems: [
        {
          identifiedObject: 'Clear PET Plastic Water Bottle',
          wasteCategory: 'Plastic',
          confidenceEstimate: 96,
          explanation: 'Transparent rigid PET bottle with plastic screw cap.',
          recommendedBin: 'Yellow Recycling Bin — Clean Plastics',
          disposalTip: 'Empty water completely and secure the cap before recycling.',
        },
      ],
      isDemo: true,
    },
  },
  {
    id: 'demo-metal-can',
    label: 'Aluminum Soda Can',
    shortTag: 'Metal · Single Item',
    imageUrl: '/src/assets/images/demo_metal_can_1796573666273.jpg',
    description: 'Dented silver and teal aluminum beverage can.',
    predefinedResult: {
      status: 'classified',
      identifiedObject: 'Aluminum Beverage Can',
      wasteCategory: 'Metal',
      confidenceEstimate: 95,
      isEstimatedConfidence: true,
      confidenceNote:
        'Demonstration example confidence score — predefined for walkthrough purposes, not a live AI prediction.',
      explanation:
        'Cylindrical aluminum beverage container with an open pull-tab lid, suitable for closed-loop metal recovery.',
      recommendedBin: 'Grey Recycling Bin — Metal & Aluminum',
      disposalTip:
        'Pour out any remaining beverage and give it a quick rinse if sticky. Avoid crushing flat if your campus uses optical sorting.',
      safetyNote:
        'Avoid pressing fingers into the sharp inner pull-tab opening when handling or rinsing.',
      detectedItems: [
        {
          identifiedObject: 'Aluminum Beverage Can',
          wasteCategory: 'Metal',
          confidenceEstimate: 95,
          explanation: 'Standard recyclable aluminum drink can.',
          recommendedBin: 'Grey Recycling Bin — Metal & Aluminum',
          disposalTip: 'Drain liquid and keep intact for automated sorting sensors.',
        },
      ],
      isDemo: true,
    },
  },
  {
    id: 'demo-organic-apple',
    label: 'Apple Core & Napkin',
    shortTag: 'Organic · Single Item',
    imageUrl: '/src/assets/images/demo_organic_apple_1796573665884.jpg',
    description: 'Eaten fruit core beside an uncoated paper napkin.',
    predefinedResult: {
      status: 'classified',
      identifiedObject: 'Apple Core & Uncoated Napkin',
      wasteCategory: 'Organic Waste',
      confidenceEstimate: 94,
      isEstimatedConfidence: true,
      confidenceNote:
        'Demonstration example confidence score — predefined for walkthrough purposes, not a live AI prediction.',
      explanation:
        'Biodegradable fruit core alongside a plain paper napkin, both suited for aerobic campus composting.',
      recommendedBin: 'Green Compost Bin — Organics & Food Scraps',
      disposalTip:
        'Check for and peel off any glossy vinyl fruit sticker before dropping the apple core into the compost bin.',
      safetyNote: '',
      detectedItems: [
        {
          identifiedObject: 'Apple Core & Uncoated Napkin',
          wasteCategory: 'Organic Waste',
          confidenceEstimate: 94,
          explanation: 'Compostable fruit core and plain uncoated paper napkin.',
          recommendedBin: 'Green Compost Bin — Organics & Food Scraps',
          disposalTip: 'Remove any produce sticker before composting.',
        },
      ],
      isDemo: true,
    },
  },
  {
    id: 'demo-multi-desk',
    label: 'Multi-Stream Desk Assortment',
    shortTag: 'Multi-Item · 4 Streams',
    imageUrl: '/src/assets/images/classroom_waste_examples_1796571015007.jpg',
    description: 'Notebook, plastic bottle, aluminum can, and apple core together.',
    predefinedResult: {
      status: 'multiple_items',
      identifiedObject: '4 Classroom Waste Items (Notebook, Bottle, Can, Apple Core)',
      wasteCategory: 'None',
      confidenceEstimate: 0,
      isEstimatedConfidence: true,
      confidenceNote:
        'Demonstration example confidence scores — predefined for walkthrough purposes, not a live AI prediction.',
      explanation:
        'Four separate waste streams appear on the surface. EcoSort AI identifies each item individually so paper stays dry and uncontaminated.',
      recommendedBin: 'Separate by item — see individual bin assignments below',
      disposalTip:
        'Keep the dry paper notebook away from leftover liquids in the bottle or can, and compost the apple core separately.',
      safetyNote:
        'Remove metal rings from the notebook before paper recycling and handle the open can tab carefully.',
      multiItemNote: 'Paper Notebook, PET Water Bottle, Aluminum Can, Apple Core',
      detectedItems: [
        {
          identifiedObject: 'Kraft Paper Notebook',
          wasteCategory: 'Paper',
          confidenceEstimate: 93,
          explanation: 'Clean, dry paper sheets bound with small metal rings.',
          recommendedBin: 'Blue Recycling Bin — Paper & Cardboard',
          disposalTip: 'Detach metal rings if possible before placing sheets in paper recycling.',
        },
        {
          identifiedObject: 'Clear PET Water Bottle',
          wasteCategory: 'Plastic',
          confidenceEstimate: 97,
          explanation: 'Empty recyclable PET bottle with white screw cap.',
          recommendedBin: 'Yellow Recycling Bin — Clean Plastics',
          disposalTip: 'Empty water completely and keep cap attached.',
        },
        {
          identifiedObject: 'Aluminum Beverage Can',
          wasteCategory: 'Metal',
          confidenceEstimate: 96,
          explanation: 'Open aluminum drink can with recycling mark.',
          recommendedBin: 'Grey Recycling Bin — Metal & Aluminum',
          disposalTip: 'Drain leftover liquid before recycling.',
        },
        {
          identifiedObject: 'Apple Core & Leaf',
          wasteCategory: 'Organic Waste',
          confidenceEstimate: 98,
          explanation: 'Biodegradable fruit core and natural leaf.',
          recommendedBin: 'Green Compost Bin — Organics & Food Scraps',
          disposalTip: 'Place directly into compost bin without plastic stickers.',
        },
      ],
      isDemo: true,
    },
  },
];
