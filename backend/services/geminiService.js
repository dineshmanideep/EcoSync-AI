import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';
dotenv.config();

const project = process.env.GOOGLE_CLOUD_PROJECT || process.env.EARTH_ENGINE_PROJECT;
const location = process.env.GOOGLE_CLOUD_LOCATION || 'us-central1';
const apiKey = process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY;
const useApiKey = Boolean(apiKey);
const model = process.env.GEMINI_MODEL || (useApiKey ? 'gemini-2.5-flash' : 'gemini-1.5-pro-002');

const genAI = useApiKey
  ? new GoogleGenAI({ apiKey })
  : new GoogleGenAI({ vertexai: true, project, location, apiVersion: 'v1' });

const generationConfig = {
  maxOutputTokens: 2048,
  temperature: 0.2,
  topP: 0.8,
};

async function generateGeminiText(prompt, expectJson = false) {
  const response = await genAI.models.generateContent({
    model,
    contents: prompt,
    config: {
      ...generationConfig,
      ...(expectJson ? { responseMimeType: 'application/json' } : {}),
    },
  });

  return (response?.text || '').trim();
}

function parseJsonResponse(responseText) {
  const normalized = responseText
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/```$/i, '')
    .trim();

  try {
    return JSON.parse(normalized);
  } catch {
    const matchedJson = normalized.match(/\{[\s\S]*\}|\[[\s\S]*\]/);
    if (matchedJson?.[0]) {
      return JSON.parse(matchedJson[0]);
    }
    throw new Error('Gemini did not return valid JSON');
  }
}

async function generateGeminiJson(prompt) {
  const text = await generateGeminiText(prompt, true);
  return parseJsonResponse(text);
}

const SYSTEM_CONTEXT = `You are an expert AI supply chain optimization engine integrated into a 
real-time logistics intelligence platform. You analyze data from vehicles, shipments, weather, 
terrain, and traffic to provide actionable recommendations. 

Always respond in valid JSON format. Be specific, data-driven, and prioritize:
1. Safety and compliance
2. Fuel efficiency and eco-impact  
3. Cost optimization
4. On-time delivery

When terrain data is provided, factor in gradients, elevation changes, and vehicle load for fuel predictions.`;

export async function analyzeDisruption(alertData, vehicleData, shipmentData) {
  try {
    const prompt = `${SYSTEM_CONTEXT}

DISRUPTION ALERT:
${JSON.stringify(alertData, null, 2)}

AFFECTED VEHICLE DATA:
${JSON.stringify(vehicleData, null, 2)}

AFFECTED SHIPMENT:
${JSON.stringify(shipmentData, null, 2)}

Analyze this disruption and respond with a JSON object containing:
{
  "severity_assessment": "string",
  "estimated_delay_hours": number,
  "confidence_score": number,
  "primary_recommendation": "string",
  "alternative_routes": ["string"],
  "load_adjustment": "string",
  "fuel_impact": "string",
  "carbon_impact": "string",
  "priority_actions": ["string"],
  "predicted_cost_impact": number,
  "reasoning": "string"
}`;
    return await generateGeminiJson(prompt);
  } catch (error) {
    console.error("Gemini disruption analysis error:", error);
    throw error; // No more mock fallbacks
  }
}

export async function predictSupplyChainRisks(allData) {
  try {
    const prompt = `${SYSTEM_CONTEXT}

CURRENT SUPPLY CHAIN STATE:
Vehicles: ${JSON.stringify(allData.vehicles?.slice(0, 10), null, 2)}
Active Shipments: ${JSON.stringify(allData.shipments?.slice(0, 10), null, 2)}
Current Alerts: ${JSON.stringify(allData.alerts?.slice(0, 5), null, 2)}

Perform a comprehensive 48-hour risk forecast. Return JSON:
{
  "overall_risk_level": "low|medium|high|critical",
  "risk_score": number,
  "predicted_disruptions": [
    {
      "type": "string",
      "probability": number,
      "timeframe_hours": number,
      "location": "string",
      "impact": "string"
    }
  ],
  "bottleneck_predictions": ["string"],
  "recommended_preemptive_actions": ["string"],
  "resource_reallocation": {
    "vehicles_to_redeploy": ["string"],
    "reason": "string"
  },
  "eco_opportunities": ["string"],
  "forecast_confidence": number,
  "gemini_insights": "string"
}`;
    return await generateGeminiJson(prompt);
  } catch (error) {
    console.error("Gemini risk prediction error:", error);
    throw error;
  }
}

export async function optimizeEcoRoute(routeData, terrainProfile, vehicleLoad) {
  try {
    const prompt = `${SYSTEM_CONTEXT}

ECO-SYNC ROUTING REQUEST:
Route: ${routeData.origin} → ${routeData.destination}
Distance: ${routeData.distance} km
Vehicle Load: ${vehicleLoad} kg
Terrain Profile: ${JSON.stringify(terrainProfile, null, 2)}

Analyze the terrain and optimize for eco-efficiency. Return JSON:
{
  "eco_score": number,
  "terrain_analysis": {
    "critical_grades": ["string"],
    "fuel_drain_zones": ["string"],
    "recovery_zones": ["string"]
  },
  "fuel_prediction": {
    "standard_route_liters": number,
    "eco_route_liters": number,
    "savings_liters": number,
    "savings_percentage": number
  },
  "carbon_analysis": {
    "standard_kg_co2": number,
    "eco_kg_co2": number,
    "reduction_kg": number
  },
  "load_optimization": {
    "current_distribution": "string",
    "recommended_redistribution": "string",
    "estimated_efficiency_gain": "string"
  },
  "speed_profile": "string",
  "waypoint_recommendations": ["string"],
  "eco_rating": "A+|A|B|C|D",
  "gemini_reasoning": "string"
}`;
    return await generateGeminiJson(prompt);
  } catch (error) {
    console.error("Gemini eco-route error:", error);
    throw error;
  }
}

export async function chatWithGemini(userMessage, context) {
  try {
    const prompt = `${SYSTEM_CONTEXT}

Current supply chain context:
- Active vehicles: ${context.vehicleCount}
- Pending alerts: ${context.alertCount}  
- At-risk shipments: ${context.riskShipments}

User query: ${userMessage}

Provide a helpful, data-driven response. Be specific and actionable.`;
    return await generateGeminiText(prompt);
  } catch (error) {
    console.error("Gemini chat error:", error);
    throw error;
  }
}
