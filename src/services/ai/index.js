import * as geminiClient from './geminiClient';
import * as vertexClient from './vertexClient';
import * as mockClient from './mockClient';

// Read configuration from environment
const provider = (import.meta.env.VITE_AI_PROVIDER || 'mock').toLowerCase();

console.log(`🤖 CarbonMind AI Router: Active Provider is "${provider.toUpperCase()}"`);

const getClient = () => {
  switch (provider) {
    case 'gemini':
      return geminiClient;
    case 'vertex':
      return vertexClient;
    case 'mock':
    default:
      return mockClient;
  }
};

/**
 * Send a message to the AI Sustainability Coach.
 * @param {Array<{role: string, text: string}>} history - Previous message history.
 * @param {string} message - Current message.
 * @param {Object} context - Optional user footprint context for personalization.
 */
export const chatWithCoach = async (history, message, context = null) => {
  const client = getClient();
  return await client.chatWithCoach(history, message, context);
};

/**
 * Generate a detailed carbon audit weekly report.
 * @param {Array<Object>} records - Carbon emission log entries.
 * @param {Array<Object>} challenges - List of accepted and completed challenges.
 */
export const generateWeeklyReport = async (records, challenges) => {
  const client = getClient();
  return await client.generateWeeklyReport(records, challenges);
};

/**
 * Generate a personalized step-by-step carbon reduction action plan.
 * @param {Object} latestRecord - The latest calculator emission details.
 */
export const generateCarbonReductionPlan = async (latestRecord) => {
  const client = getClient();
  return await client.generateCarbonReductionPlan(latestRecord);
};

/**
 * Generate dynamic challenges tailored to user categories.
 * @param {number} sustainabilityScore - The user's score out of 100.
 * @param {Object} categoryBreakdown - High-emissions breakdowns to address.
 */
export const generatePersonalizedChallenges = async (sustainabilityScore, categoryBreakdown) => {
  const client = getClient();
  return await client.generatePersonalizedChallenges(sustainabilityScore, categoryBreakdown);
};
