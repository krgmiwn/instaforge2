
import { GoogleGenAI, Type } from "@google/genai";
import { ProfileDraft } from "../types";

// Generates an optimized profile suggestion using Gemini 3 Flash
export const generateProfileOptimization = async (email: string, platform: string): Promise<ProfileDraft> => {
  // Always use a named parameter for apiKey and use process.env.API_KEY directly
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `Suggest a professional ${platform} profile based on the email address: ${email}. Generate a catchy username, full name, and a short engaging bio.`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          username: { type: Type.STRING },
          fullName: { type: Type.STRING },
          bio: { type: Type.STRING },
          suggestedProfilePicDescription: { type: Type.STRING }
        },
        required: ["username", "fullName", "bio", "suggestedProfilePicDescription"]
      }
    }
  });

  try {
    // Access .text property directly (not a method) as per SDK rules
    const jsonStr = response.text || '{}';
    return JSON.parse(jsonStr) as ProfileDraft;
  } catch (e) {
    console.error("Failed to parse AI response", e);
    return {
      username: email.split('@')[0],
      fullName: "New User",
      bio: "Professional Account",
      suggestedProfilePicDescription: "Minimalist brand logo"
    };
  }
};
