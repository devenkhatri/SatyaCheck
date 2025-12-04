import { GoogleGenAI } from "@google/genai";
import { FactCheckResult, GroundingMetadata } from "../types";

// Initialize Gemini Client
// Note: API key is expected to be in process.env.API_KEY
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const checkFacts = async (articleText: string): Promise<FactCheckResult> => {
  try {
    const modelId = 'gemini-2.5-flash';
    
    // We strictly use gemini-2.5-flash for the googleSearch tool as requested for general text tasks with grounding
    // Note: Do not set responseMimeType or responseSchema when using googleSearch tool.
    
    const prompt = `
      Act as an expert fact-checker for Gujarati news media. 
      Analyze the following news article text (which may be in Gujarati or English).
      
      You MUST use the Google Search tool to verify the specific claims, dates, names, and events mentioned in the article.
      
      IMPORTANT: 
      1. Prioritize finding Gujarati language news sources (Google News Gujarati, reputable local Gujarat newspapers) for verification.
      2. If local sources are unavailable, use international reputable sources.
      3. The "Analysis" and "Conclusion" sections of your response MUST be written in the Gujarati language (ગુજરાતી).

      Format your response strictly as follows:
      VERDICT: [Choose one: True, False, Misleading, Unverified, Mixed]
      CONFIDENCE_SCORE: [A number between 0 and 100 representing your confidence in the verdict]
      
      ## Analysis
      [Provide a detailed analysis in Gujarati (ગુજરાતી). Summarize the article's main claim first. Then, explain what your search results found. Compare the article's claims with the search results. Highlight any discrepancies.]

      ## Conclusion
      [A brief final summary of the fact check in Gujarati (ગુજરાતી).]

      Article Text:
      "${articleText}"
    `;

    const response = await ai.models.generateContent({
      model: modelId,
      contents: prompt,
      config: {
        tools: [{ googleSearch: {} }],
        temperature: 0.3, // Lower temperature for more factual responses
      },
    });

    const text = response.text || "No analysis generated.";
    
    // Extract Metadata for Grounding (Citations)
    // The SDK provides this in the candidate's groundingMetadata
    const groundingMetadata = response.candidates?.[0]?.groundingMetadata as GroundingMetadata | undefined;
    
    const sources = groundingMetadata?.groundingChunks
      ?.filter(chunk => chunk.web?.uri && chunk.web?.title)
      .map(chunk => ({
        title: chunk.web!.title,
        url: chunk.web!.uri
      })) || [];

    // Eliminate duplicate sources based on URL
    const uniqueSources = Array.from(new Map(sources.map(item => [item.url, item])).values());

    // Parse the structured text to extract Verdict and Score
    // We expect VERDICT and CONFIDENCE_SCORE to remain in English based on the prompt instructions.
    const verdictMatch = text.match(/VERDICT:\s*(True|False|Misleading|Unverified|Mixed)/i);
    const scoreMatch = text.match(/CONFIDENCE_SCORE:\s*(\d+)/i);

    const verdict = (verdictMatch ? verdictMatch[1] : 'Unverified') as FactCheckResult['verdict'];
    const score = scoreMatch ? parseInt(scoreMatch[1], 10) : 0;

    // Clean up the text to remove the metadata headers we parsed
    const cleanText = text
      .replace(/VERDICT:.*\n?/, '')
      .replace(/CONFIDENCE_SCORE:.*\n?/, '')
      .trim();

    return {
      rawText: cleanText,
      verdict,
      score,
      sources: uniqueSources,
    };

  } catch (error) {
    console.error("Fact check failed:", error);
    throw error;
  }
};