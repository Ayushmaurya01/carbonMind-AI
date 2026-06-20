/**
 * Vertex AI Ready Client Template
 * 
 * In a production-ready cloud deployment, client-side applications should not store
 * private Google Cloud credentials. Instead, calls to Vertex AI are routed through
 * a secure backend service (e.g., Node.js running on Cloud Run or a Cloud Function).
 * 
 * Below is the architecture template and structure for invoking models (like gemini-1.5-flash)
 * via Vertex AI REST endpoints.
 */

// If your backend proxy runs on a specific URL:
const VERTEX_PROXY_URL = import.meta.env.VITE_VERTEX_PROXY_URL || '/api/vertex';

const callVertexProxy = async (endpoint, payload) => {
  try {
    const response = await fetch(`${VERTEX_PROXY_URL}/${endpoint}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(payload)
    });
    
    if (!response.ok) {
      throw new Error(`Vertex Proxy HTTP Error: ${response.status}`);
    }
    
    const data = await response.json();
    return data.result;
  } catch (error) {
    console.error("Vertex API Proxy Communication Error:", error);
    throw new Error(`Vertex AI Proxy Error: ${error.message}. Set VITE_AI_PROVIDER=mock or gemini to run client-side.`);
  }
};

export const chatWithCoach = async (history, message, context = null) => {
  console.log("⚡ Routing Coach request to Vertex AI API...");
  // Structure the payload in Vertex AI format
  const payload = {
    contents: [
      ...history.map(msg => ({
        role: msg.role === 'user' ? 'user' : 'model',
        parts: [{ text: msg.text }]
      })),
      { role: 'user', parts: [{ text: message }] }
    ],
    systemInstruction: {
      parts: [{ text: "You are the CarbonMind AI Sustainability Coach, powered by Google Vertex AI. Help the user track and reduce emissions." }]
    },
    generationConfig: {
      temperature: 0.7,
      maxOutputTokens: 800
    },
    context
  };
  
  return await callVertexProxy('chat', payload);
};

export const generateWeeklyReport = async (records, challenges) => {
  console.log("⚡ Routing Weekly Report to Vertex AI API...");
  const payload = { records, challenges };
  return await callVertexProxy('weekly-report', payload);
};

export const generateCarbonReductionPlan = async (latestRecord) => {
  console.log("⚡ Routing Carbon Reduction Plan to Vertex AI API...");
  const payload = { latestRecord };
  return await callVertexProxy('reduction-plan', payload);
};

export const generatePersonalizedChallenges = async (sustainabilityScore, categoryBreakdown) => {
  console.log("⚡ Routing Challenge Generator to Vertex AI API...");
  const payload = { sustainabilityScore, categoryBreakdown };
  return await callVertexProxy('generate-challenges', payload);
};
