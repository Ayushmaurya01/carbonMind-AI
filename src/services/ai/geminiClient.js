import { GoogleGenerativeAI } from '@google/generative-ai';

// Initialize the Gemini API client
const getModel = () => {
  const apiKey = import.meta.env.VITE_GEMINI_API_KEY;
  if (!apiKey || apiKey === 'mock-key-not-set' || apiKey.trim() === '') {
    throw new Error('Gemini API key is not configured. Please set VITE_GEMINI_API_KEY in your .env file.');
  }
  const genAI = new GoogleGenerativeAI(apiKey);
  return genAI.getGenerativeModel({ model: 'gemini-flash-latest' });
};

const getJsonModel = () => {
  const apiKey = import.meta.env.VITE_GEMINI_API_KEY;
  if (!apiKey || apiKey === 'mock-key-not-set' || apiKey.trim() === '') {
    throw new Error('Gemini API key is not configured. Please set VITE_GEMINI_API_KEY in your .env file.');
  }
  const genAI = new GoogleGenerativeAI(apiKey);
  return genAI.getGenerativeModel({ 
    model: 'gemini-flash-latest',
    generationConfig: { responseMimeType: 'application/json' }
  });
};

export const chatWithCoach = async (history, message, context = null) => {
  try {
    const apiKey = import.meta.env.VITE_GEMINI_API_KEY;
    if (!apiKey || apiKey === 'mock-key-not-set' || apiKey.trim() === '') {
      throw new Error('Gemini API key is not configured. Please set VITE_GEMINI_API_KEY in your .env file.');
    }
    
    // System prompt setting the context
    let systemInstruction = `You are the CarbonMind AI Sustainability Coach, a friendly, knowledgeable, and action-oriented environmental expert. 
Your goal is to help users track, understand, and reduce their carbon footprint.
Keep your answers engaging, encouraging, and structured (use bullet points or bold text where appropriate).
Never sound preachy; instead, offer practical alternatives and emphasize cost savings and health benefits alongside carbon reductions.`;

    if (context) {
      systemInstruction += `\n\nHere is the user's current carbon footprint profile:
- Monthly Transport Emissions: ${context.transport?.emissions || 0} kg CO2e (${context.transport?.details || 'N/A'})
- Monthly Electricity Emissions: ${context.electricity?.emissions || 0} kg CO2e (${context.electricity?.details || 'N/A'})
- Monthly Water Emissions: ${context.water?.emissions || 0} kg CO2e (${context.water?.details || 'N/A'})
- Monthly Food Emissions: ${context.food?.emissions || 0} kg CO2e (${context.food?.details || 'N/A'})
- Monthly Waste Emissions: ${context.waste?.emissions || 0} kg CO2e (${context.waste?.details || 'N/A'})
- Total Monthly Footprint: ${context.totalEmissions || 0} kg CO2e.
- Current Sustainability Score: ${context.sustainabilityScore || 0}/100.
Refer to these numbers when answering if relevant, or use them to tailor your tips.`;
    }

    // Filter history so it starts with a 'user' message as required by the Google Gen AI SDK.
    // If the first message in the list is a welcome message from the 'model', we slice it off.
    const startIdx = history.length > 0 && history[0].role === 'model' ? 1 : 0;

    // Convert history format to Gemini format (role: 'user' | 'model', parts: [{text: string}])
    const contents = history.slice(startIdx).map(msg => ({
      role: msg.role === 'user' ? 'user' : 'model',
      parts: [{ text: msg.text }]
    }));

    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({ 
      model: 'gemini-flash-latest',
      systemInstruction: systemInstruction
    });

    const chatSession = model.startChat({
      history: contents
    });

    const result = await chatSession.sendMessage(message);
    const response = await result.response;
    return response.text();
  } catch (error) {
    console.error("Gemini Coach Chat Error:", error);
    throw new Error(`Gemini Coach Error: ${error.message}`);
  }
};

export const generateWeeklyReport = async (records, challenges) => {
  try {
    const model = getModel();
    const latestRecord = records[0] || {};
    const challengeSummary = challenges.map(c => `- ${c.title} (${c.type}): ${c.completed ? 'Completed' : `In-Progress: ${c.progress}/${c.target} days`}`).join('\n');
    
    const prompt = `You are a professional carbon auditor. Generate a comprehensive Weekly Sustainability Report for the user based on their carbon records history and challenge tracker.
    
    User Carbon Record Profile:
    - Transportation: ${latestRecord.transport || 0} kg CO2e/month
    - Electricity: ${latestRecord.electricity || 0} kg CO2e/month
    - Water: ${latestRecord.water || 0} kg CO2e/month
    - Food: ${latestRecord.food || 0} kg CO2e/month
    - Waste: ${latestRecord.waste || 0} kg CO2e/month
    - Total Monthly Emissions: ${latestRecord.total || 0} kg CO2e/month
    
    User Active Challenges:
    ${challengeSummary || 'No challenges active this week.'}

    Generate a beautiful, production-ready markdown report with the following structure:
    1. **Executive Overview**: A 2-sentence summary of their footprint status.
    2. **Emissions Breakdown Analysis**: An analysis of where their highest emissions are coming from (suggest comparisons with typical national levels, e.g. average monthly carbon footprint of ~1300 kg CO2e for US, or ~400 kg CO2e globally).
    3. **Challenge Audit**: A summary of their challenge accomplishments and points earned.
    4. **Weekly Impact Opportunities**: 3 high-impact, custom recommendations with estimated carbon savings (in kg CO2e) and difficulty levels (Low/Medium/High).
    
    Return ONLY standard markdown. Do not wrap the output in markdown block fences like "\`\`\`markdown".`;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    return response.text();
  } catch (error) {
    console.error("Gemini Report Generation Error:", error);
    throw new Error(`Gemini Report Error: ${error.message}`);
  }
};

export const generateCarbonReductionPlan = async (latestRecord) => {
  try {
    const model = getModel();
    const prompt = `You are an expert climate advisor. Create a personalized carbon reduction action plan based on this carbon record questionnaire:
    
    Emissions Data:
    - Transport (Commuting and driving habits): ${latestRecord.transport || 0} kg CO2e/month
    - Energy (Electricity, cooking, appliances): ${latestRecord.electricity || 0} kg CO2e/month
    - Water (Usage, heating, length of showers): ${latestRecord.water || 0} kg CO2e/month
    - Food (Diet preference, local sourcing): ${latestRecord.food || 0} kg CO2e/month
    - Waste (Recycling habits, garbage size): ${latestRecord.waste || 0} kg CO2e/month
    - Total Footprint: ${latestRecord.total || 0} kg CO2e/month
    
    Provide an actionable 4-week structured reduction plan. For each week, specify:
    1. **Weekly Milestone**: High-level focus (e.g. Week 1: Green Commutes, Week 2: Food Habits)
    2. **Concrete Steps**: Bullet points of specific tasks
    3. **Estimated Savings**: Estimated monthly carbon reduction in kg CO2e if executed
    
    Format the output cleanly in markdown.`;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    return response.text();
  } catch (error) {
    console.error("Gemini Reduction Plan Error:", error);
    throw new Error(`Gemini Reduction Plan Error: ${error.message}`);
  }
};

export const generatePersonalizedChallenges = async (sustainabilityScore, categoryBreakdown) => {
  try {
    const model = getJsonModel();
    const prompt = `You are the CarbonMind challenge engine. Create 4 personalized eco-challenges for a user based on their data.
    
    Context:
    - Sustainability Score: ${sustainabilityScore}/100 (where 100 is excellent, 0 is high emitter)
    - High-Emission Sectors (in order of urgency): ${JSON.stringify(categoryBreakdown)}
    
    Generate exactly 4 challenges, prioritizing sectors with high emissions.
    The response MUST be a valid JSON array, containing exactly 4 objects with this structure:
    [
      {
        "title": "Short title",
        "type": "transport" | "energy" | "water" | "food" | "waste",
        "goal": "Clear actionable description of the goal",
        "points": number (between 50 and 250),
        "target": number (target days, e.g. 5, 7, 14)
      }
    ]`;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const jsonText = response.text();
    return JSON.parse(jsonText);
  } catch (error) {
    console.error("Gemini Challenge Generation Error:", error);
    throw new Error(`Gemini Challenge Generation Error: ${error.message}`);
  }
};
