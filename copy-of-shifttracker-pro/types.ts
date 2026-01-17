
export interface WorkRecord {
  id: string;
  date: string; // YYYY-MM-DD
  timeIn: string; // HH:mm
  timeOut: string; // HH:mm
  totalHours: number;
  imageData?: string; // base64 encoded string for localStorage
  notes?: string; // Optional user notes
  createdAt: number; // Timestamp for retention policy
}

export interface Summary {
  daily: number;
  weekly: number;
  monthly: number;
  yearly: number;
}
