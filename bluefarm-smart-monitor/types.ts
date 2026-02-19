export interface FarmerUser {
  id: number;
  name: string;
  phone: string;
  state?: string;
  region?: string;
  primary_fish?: string;
}

export interface SensorData {
  id: string;
  label: string;
  value: number;
  unit: string;
  min: number;
  max: number;
  status: 'Good' | 'Attention' | 'Critical';
  explanation: string;
  color: string;
  trend: number[];
}

export interface SensorLatestResponse {
  id: string;
  value: number;
  unit: string;
  recorded_at: string;
  trend: number[];
}

export interface MarketPrice {
  id: number;
  species: string;
  size: string;
  price: string;
  region: string;
  updated_at: string;
}

export enum AISpeed {
  FAST = 'fast',
  PRO = 'pro',
  THINK = 'think',
}

export type AspectRatio = '1:1' | '2:3' | '3:2' | '3:4' | '4:3' | '9:16' | '16:9' | '21:9';
