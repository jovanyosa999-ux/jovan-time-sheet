
import { WorkRecord } from './types';

const STORAGE_KEY = 'shift_tracker_records';

export const saveRecord = async (record: WorkRecord): Promise<void> => {
  const records = await getAllRecords();
  const index = records.findIndex(r => r.id === record.id);
  
  if (index !== -1) {
    // Update existing
    records[index] = record;
  } else {
    // Add new
    records.push(record);
  }
  
  localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
};

export const getAllRecords = async (): Promise<WorkRecord[]> => {
  const data = localStorage.getItem(STORAGE_KEY);
  if (!data) return [];
  try {
    return JSON.parse(data);
  } catch (e) {
    console.error("Failed to parse storage data", e);
    return [];
  }
};

export const deleteRecord = async (id: string): Promise<void> => {
  const records = await getAllRecords();
  const filtered = records.filter(r => r.id !== id);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(filtered));
};

export const cleanupOldPhotos = async (): Promise<number> => {
  const records = await getAllRecords();
  // 3 months in milliseconds (approx 90 days)
  const threeMonthsAgo = Date.now() - (90 * 24 * 60 * 60 * 1000);
  let cleanedCount = 0;

  const updatedRecords = records.map(record => {
    if (record.createdAt < threeMonthsAgo && record.imageData) {
      cleanedCount++;
      const { imageData, ...rest } = record;
      return rest as WorkRecord;
    }
    return record;
  });

  if (cleanedCount > 0) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedRecords));
  }

  return cleanedCount;
};
