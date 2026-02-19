
import React from 'react';
import { SensorData } from './types';

export const INITIAL_SENSORS: SensorData[] = [
  {
    id: 'ph',
    label: 'pH Level',
    value: 7.2,
    unit: '',
    min: 6.5,
    max: 8.5,
    status: 'Good',
    explanation: 'Slightly alkaline water is ideal for most freshwater fish growth.',
    color: 'emerald',
    trend: [7.1, 7.2, 7.0, 7.3, 7.2, 7.2, 7.1, 7.2]
  },
  {
    id: 'temp',
    label: 'Temperature',
    value: 26.5,
    unit: '°C',
    min: 24,
    max: 30,
    status: 'Good',
    explanation: 'Current temperature supports optimal metabolism and feed conversion.',
    color: 'teal',
    trend: [25.5, 26.0, 26.2, 26.5, 26.8, 26.5, 26.4, 26.5]
  },
  {
    id: 'do',
    label: 'Dissolved Oxygen',
    value: 4.8,
    unit: 'mg/L',
    min: 5.0,
    max: 8.0,
    status: 'Attention',
    explanation: 'Oxygen levels are dropping. Consider turning on aerators shortly.',
    color: 'cyan',
    trend: [6.2, 5.8, 5.5, 5.2, 5.0, 4.9, 4.8, 4.8]
  },
  {
    id: 'turb',
    label: 'Turbidity',
    value: 15,
    unit: 'NTU',
    min: 10,
    max: 30,
    status: 'Good',
    explanation: 'Water clarity is within healthy range for visibility and light penetration.',
    color: 'blue',
    trend: [12, 14, 15, 13, 15, 16, 15, 15]
  },
  {
    id: 'ammonia',
    label: 'Ammonia',
    value: 0.01,
    unit: 'ppm',
    min: 0,
    max: 0.05,
    status: 'Good',
    explanation: 'Ammonia levels are negligible, indicating efficient bio-filtration.',
    color: 'indigo',
    trend: [0.02, 0.01, 0.01, 0.01, 0.01, 0.02, 0.01, 0.01]
  },
  {
    id: 'water',
    label: 'Water Level',
    value: 1.2,
    unit: 'm',
    min: 1.0,
    max: 1.5,
    status: 'Good',
    explanation: 'Depth is stable. Optimal for temperature buffering.',
    color: 'sky',
    trend: [1.2, 1.2, 1.2, 1.1, 1.2, 1.2, 1.2, 1.2]
  }
];

export const ASPECT_RATIOS: { label: string; value: any }[] = [
  { label: '1:1 Square', value: '1:1' },
  { label: '4:3 Standard', value: '4:3' },
  { label: '16:9 Cinema', value: '16:9' },
  { label: '9:16 Portrait', value: '9:16' },
  { label: '21:9 Ultra', value: '21:9' },
  { label: '3:2 Classic', value: '3:2' },
  { label: '2:3 Photo', value: '2:3' },
];
