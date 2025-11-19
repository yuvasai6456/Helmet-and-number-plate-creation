import { GoogleGenAI, Type, Schema } from "@google/genai";
import { DashboardMetrics, Incident, ImageAnalysisResult } from "../types";

const GEMINI_API_KEY = process.env.API_KEY;

// Initialize the client only when needed to avoid issues if key is missing initially
const getAiClient = () => {
  if (!GEMINI_API_KEY) {
    throw new Error("API Key not found");
  }
  return new GoogleGenAI({ apiKey: GEMINI_API_KEY });
};

export const generateSafetyReport = async (
  metrics: DashboardMetrics,
  recentIncidents: Incident[],
  topLocations: { name: string; value: number }[]
): Promise<string> => {
  try {
    if (!GEMINI_API_KEY) {
      return "AI Insights unavailable: Missing API Key.";
    }

    const ai = getAiClient();
    
    const prompt = `
      Act as a senior Traffic Safety Analyst. Analyze the following helmet compliance data and provide a concise executive summary.
      
      Data Summary:
      - Total Violations Observed: ${metrics.totalViolations}
      - Overall Compliance Rate: ${metrics.complianceRate.toFixed(2)}%
      - Average Violations/Hour: ${metrics.avgViolationsPerHour.toFixed(2)}
      
      Top 3 High Risk Locations:
      ${topLocations.slice(0, 3).map(l => `- ${l.name}: ${l.value} violations`).join('\n')}

      Recent Incident Sample:
      ${recentIncidents.slice(0, 3).map(i => `- ${i.timestamp}: ${i.vehicleType} at ${i.locationId} (${i.violationCount} no-helmet)`).join('\n')}

      Please provide:
      1. A brief assessment of the current safety situation (Good/Concern/Critical).
      2. Three specific, actionable recommendations for traffic authorities based on the location and vehicle data.
      3. A short "Focus Area" statement.

      Format the response in clean HTML (without markdown code blocks or <html> tags) using <h3> for headers and <ul>/<li> for lists. Keep it professional.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });

    return response.text;

  } catch (error) {
    console.error("Error generating insights:", error);
    return "<p>Unable to generate insights at this time. Please check your connection or API configuration.</p>";
  }
};

export const analyzeTrafficImage = async (base64Data: string, mimeType: string): Promise<ImageAnalysisResult> => {
  if (!GEMINI_API_KEY) {
    throw new Error("API Key not found");
  }

  const ai = getAiClient();

  const schema: Schema = {
    type: Type.OBJECT,
    properties: {
      vehicleType: { type: Type.STRING, description: "Type of vehicle (Motorcycle, Scooter, Bicycle, etc.)" },
      numberPlate: { type: Type.STRING, description: "The alphanumeric license plate text if clearly visible, otherwise 'Not Detected'" },
      riderCount: { type: Type.INTEGER, description: "Total number of people on the vehicle" },
      riders: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
             id: { type: Type.INTEGER },
             wearingHelmet: { type: Type.BOOLEAN },
             description: { type: Type.STRING, description: "Role (e.g., Driver, Passenger)" }
          },
          required: ["id", "wearingHelmet", "description"]
        }
      },
      isViolation: { type: Type.BOOLEAN, description: "True if anyone is missing a helmet or if there is another visible safety violation" }
    },
    required: ["vehicleType", "numberPlate", "riderCount", "riders", "isViolation"]
  };

  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash',
    contents: {
      parts: [
        { inlineData: { data: base64Data, mimeType: mimeType } },
        { text: "Analyze this traffic image. Identify the vehicle type, read the number plate if visible, count the riders, and determine if each rider is wearing a helmet." }
      ]
    },
    config: {
      responseMimeType: "application/json",
      responseSchema: schema
    }
  });

  if (!response.text) {
    throw new Error("No response from AI model");
  }

  return JSON.parse(response.text) as ImageAnalysisResult;
};