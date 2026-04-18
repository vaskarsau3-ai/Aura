import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export async function suggestPdfName(contentSnippet: string): Promise<string> {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Based on the following document text snippet, suggest a professional, concise filename (without extension).
      
      Snippet: ${contentSnippet.substring(0, 1000)}`,
      config: {
        systemInstruction: "You are a professional document manager. Output ONLY the suggested filename.",
      }
    });
    
    return response.text?.trim().replace(/[/\\?%*:|"<>]/g, '-') || "Document";
  } catch (error) {
    console.error("AI Naming Error:", error);
    return "Document_" + new Date().getTime();
  }
}

export async function analyzeDocumentType(contentSnippet: string): Promise<string> {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Analyze this snippet and categorize the document (Invoice, Receipt, Letter, ID Card, Form, Book, Other).
      
      Snippet: ${contentSnippet.substring(0, 500)}`,
      config: {
        systemInstruction: "Output ONLY the category name.",
      }
    });
    
    return response.text?.trim() || "Other";
  } catch (error) {
    return "Other";
  }
}
