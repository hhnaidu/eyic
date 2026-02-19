// shared types for the app

export interface User {
  id: string;
  email?: string;
  phone?: string;
}

export interface SensorData {
  ph_level: number;
  temperature: number;
  dissolved_oxygen: number;
  turbidity: number;
  ammonia: number;
  water_level: number;
}
