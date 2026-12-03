export interface CropSample {
  id: string;
  name: string;
  description: string;
  imageUrl: string;
  status: "Healthy" | "Diseased";
  crop_identified: string;
  disease_name: string | null;
  confidence_score: number;
  precautionary_measures: string[];
}

export const PRESET_SAMPLES: CropSample[] = [
  {
    id: "tomato-curl",
    name: "Tomato Leaf Curl",
    description: "Yellowing and curling leaves with stagnant flower clusters.",
    imageUrl: "https://images.unsplash.com/photo-1591857177580-fc82b17af0af?auto=format&fit=crop&w=600&q=80",
    status: "Diseased",
    crop_identified: "Tomato (Solanum lycopersicum)",
    disease_name: "Tomato Yellow Leaf Curl Virus (TYLCV)",
    confidence_score: 0.94,
    precautionary_measures: [
      "Vector Control: Apply insecticidal soaps or neem oil to control sweetpotato whitefly (Bemisia tabaci) populations.",
      "Sanitation: Uproot and bag affected plants immediately to prevent the virus from spreading to neighboring healthy crops.",
      "Physical Barrier: Utilize fine-mesh insect netting or floating row covers over young nursery beds.",
      "Resistant Varieties: For subsequent planting cycles, prioritize purchasing TYLCV-resistant hybrid tomato lines."
    ]
  },
  {
    id: "potato-healthy",
    name: "Healthy Potato Leaf",
    description: "Vibrant emerald green leaves showing excellent turgor pressure and zero spots.",
    imageUrl: "https://images.unsplash.com/photo-1518977676601-b53f82aba655?auto=format&fit=crop&w=600&q=80",
    status: "Healthy",
    crop_identified: "Potato (Solanum tuberosum)",
    disease_name: "None",
    confidence_score: 0.98,
    precautionary_measures: [
      "Watering Guidelines: Apply water at the base of the crop (drip irrigation) to maintain dry foliage and reduce fungal spores.",
      "Soil Aeration: Ensure soil is well-draining and aerated to avoid root rot and enhance nutrient uptake.",
      "Nutrient Supply: Maintain a balanced N-P-K fertilizer routine to sustain robust developmental immune responses.",
      "Routine Weed Control: Regularly clean beds of competitive nightshade weeds that host potato wireworms."
    ]
  },
  {
    id: "corn-rust",
    name: "Corn Common Rust",
    description: "Cinnamon-brown elongated pustules appearing on upper and lower leaf surfaces.",
    imageUrl: "https://images.unsplash.com/photo-1530595467537-0b5996c41f2d?auto=format&fit=crop&w=600&q=80",
    status: "Diseased",
    crop_identified: "Sweet Corn (Zea mays)",
    disease_name: "Common Rust (Puccinia sorghi)",
    confidence_score: 0.89,
    precautionary_measures: [
      "Fungicide Application: Apply preventative strobilurin or triazole fungicides at the first sign of pustule formation.",
      "Debris Removal: Deep till or clear crop residue post-harvest to destroy overwintering rust spores.",
      "Crop Rotation: Plant legumes or brassicas in the next cycle to interrupt the rust rust cycles.",
      "Air Circulation: Space corn crops correctly to enable rapid sun drying of early morning dew."
    ]
  }
];
