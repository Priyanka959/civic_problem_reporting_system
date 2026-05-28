import axios, { AxiosError } from 'axios';
import { ComplaintCategory, ComplaintPriority, IAIPrediction } from '../types';
import logger from '../utils/logger';

const AI_SERVICE_URL = process.env.AI_SERVICE_URL || 'http://localhost:8000';
const AI_TIMEOUT_MS = 10_000; // 10 seconds

const aiClient = axios.create({
  baseURL: AI_SERVICE_URL,
  timeout: AI_TIMEOUT_MS,
  headers: { 'Content-Type': 'application/json' },
});

/**
 * Sends complaint text to FastAPI /predict endpoint
 * Returns AI-predicted category + confidence score
 * Falls back gracefully on failure (never throws)
 */
export const predictCategory = async (
  title: string,
  description: string
): Promise<IAIPrediction | null> => {
  try {
    const response = await aiClient.post<IAIPrediction>('/predict', {
      title,
      description,
    });

    const { category, priority, confidence, reasoning } = response.data;

    // Validate the returned category is in our enum
    if (!Object.values(ComplaintCategory).includes(category)) {
      logger.warn(`AI returned unknown category: ${category}`);
      return null;
    }

    // Map AI priority to our enum
    const parsedPriority = String(priority).toLowerCase() as ComplaintPriority;
    const finalPriority = Object.values(ComplaintPriority).includes(parsedPriority)
      ? parsedPriority
      : ComplaintPriority.MEDIUM;

    return { 
      category, 
      priority: finalPriority,
      confidence: Math.min(Math.max(confidence, 0), 1),
      reasoning
    };      
  } catch (error) {
    const axiosError = error as AxiosError;
    if (axiosError.code === 'ECONNREFUSED') {
      logger.warn('AI service unavailable — skipping classification');
    } else if (axiosError.code === 'ECONNABORTED') {
      logger.warn('AI service timed out — skipping classification');
    } else {
      logger.error('AI prediction failed:', axiosError.message);
    }
    return null; // Graceful degradation
  }
};

/**
 * Health check for AI service
 */
export const checkAIHealth = async (): Promise<boolean> => {
  try {
    await aiClient.get('/health', { timeout: 3000 });
    return true;
  } catch {
    return false;
  }
};
