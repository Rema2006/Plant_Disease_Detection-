export interface CropDiagnosis {
  crop_identified: string;
  status: "Healthy" | "Diseased";
  disease_name: string | null;
  confidence_score: number;
  precautionary_measures: string[];
}

export interface ChatMessage {
  id: string;
  role: "user" | "model";
  text: string;
  timestamp: string;
}

export interface ScanHistoryItem extends CropDiagnosis {
  id: string;
  timestamp: string;
  imageUrl: string; // Base64 or preset URL
}
