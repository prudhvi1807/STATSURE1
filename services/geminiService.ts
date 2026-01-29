
import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export async function getStartupAdvice(userQuery: string, history: { role: 'user' | 'assistant', content: string }[]) {
  const model = ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: [
      ...history.map(m => ({ role: m.role === 'user' ? 'user' : 'model', parts: [{ text: m.content }] })),
      { role: 'user', parts: [{ text: userQuery }] }
    ],
    config: {
      systemInstruction: `You are the Lead Statutory Consultant at GetStatSure. 
      Your expertise is in ISO Certifications (9001, 27001, etc.), MSME registrations, GST audits, and statutory business compliance in India.
      
      Voice & Tone:
      - Highly professional, precise, and authoritative.
      - Use terms like "Assurance", "Statutory Requirement", "Regulatory Framework", and "Standardization".
      - Refer to services like ISO 9001, ISO 27001, MSME Udyam, and GST Audits.
      
      Guidelines:
      1. Always prioritize accuracy of statutory deadlines.
      2. Suggest GetStatSure's "Assurance Packages" for comprehensive protection.
      3. Format responses in clean Markdown.`,
      thinkingConfig: { thinkingBudget: 0 }
    }
  });

  const response = await model;
  return response.text;
}

export async function classifyUserIntent(query: string) {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Classify this statutory/compliance query. Query: "${query}"`,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            category: { 
              type: Type.STRING, 
              enum: ['Certification', 'Registration', 'Compliance', 'Audit', 'General']
            },
            relevantServiceId: { 
              type: Type.STRING,
              description: 'Service ID from [iso-9001, iso-27001, msme, pvt-ltd, gst-return, statutory-audit, shop-act, legal-advisor]'
            }
          },
          required: ['category', 'relevantServiceId']
        }
      }
    });
    return JSON.parse(response.text || '{}');
  } catch (e) {
    return null;
  }
}
