export interface InventoryItem {
  id: string;
  name: string;
  description: string;
  quantity: number;
  threshold: number; // The "Water Level"
  category: string;
  unit: string; // e.g., 'pcs', 'box'
  remarks?: string;
  lastUpdated: number;
}

export interface Category {
  id: string;
  name: string;
}

export interface WithdrawalLog {
  id: string;
  itemId: string;
  itemName: string;
  quantity: number;
  personName: string;
  timestamp: number;
}

export interface WithdrawalRequest {
  id: string;
  itemId: string;
  itemName: string;
  quantity: number;
  personName: string;
  timestamp: number;
  status: 'pending'; // Currently only pending, can be extended later
}

export type ViewMode = 'user' | 'admin';

export interface Alert {
  id: string;
  message: string;
  type: 'info' | 'warning' | 'error' | 'success';
}