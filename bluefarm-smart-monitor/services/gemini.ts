import { AISpeed } from '../types';
import { aiAPI, marketAPI } from './api';

export const getMarketPrices = async (region?: string) => {
  return marketAPI.getPrices(region);
};

export const getMarketEnrichment = async (region: string) => {
  return aiAPI.marketEnrich(region);
};

export const chatWithAI = async (message: string, speed: AISpeed) => {
  const response = await aiAPI.advisor(message, speed);
  return response.text || "I'm sorry, I couldn't process that.";
};

export const analyzeImage = async (base64Image: string, mimeType: string, prompt?: string) => {
  const response = await aiAPI.diagnosis(base64Image, mimeType, prompt);
  return response.text || 'Analysis failed.';
};

export const generatePondImage = async (prompt: string, aspectRatio: string) => {
  const response = await aiAPI.generator(prompt, aspectRatio);
  return response.imageDataUrl;
};
