
import { GoogleGenAI, Type } from "@google/genai";
import { AnalysisResult } from "../types";

export const analyzeLetterboxdProfile = async (
  username: string,
  location: string,
  count: number = 5
): Promise<AnalysisResult> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const targetUser = username.trim().toLowerCase().replace('@', '').replace(/\s+/g, '');

  const prompt = `
    TASK: Find ${count} movies for the Letterboxd user "${targetUser}" that are rated 4.0+ on Letterboxd and are definitely NOT in their watched history.
    
    ACCURACY PROTOCOL (STRICT ENFORCEMENT):
    1. Scan "https://letterboxd.com/${targetUser}/films/" – look for ANY presence of these films. If a film is listed there, even if it has no rating, it has been watched. DO NOT recommend it.
    2. Letterboxd visually marks watched films with an "eye" icon or specific checkmarks in search results. Ensure your recommended films have NO such markers for user "${targetUser}".
    3. The Letterboxd average rating MUST be 4.0 stars or higher.
    
    POSTER PROTOCOL:
    - Search TMDB specifically for the movie title and the correct release year to get the exact "poster_path".
    - The final URL MUST BE: https://image.tmdb.org/t/p/w780/[poster_path].jpg
    - Do NOT use low-quality thumbnails or incorrect movie posters.
    
    SEARCH GUIDANCE:
    - Look for "Masterpieces" or "Hidden Gems" that fit the user's apparent taste but are conspicuously missing from their list.
    - Check streaming availability in "${location}".
    
    JSON FORMAT:
    {
      "movies": [
        {
          "title": "Exact Title",
          "year": "YYYY",
          "averageRating": "4.x",
          "synopsis": "One sentence punchy summary",
          "posterUrl": "https://image.tmdb.org/t/p/w780/...",
          "watchLinks": [{"name": "Provider", "url": "Link"}],
          "letterboxdUrl": "https://letterboxd.com/film/..."
        }
      ]
    }
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        tools: [{ googleSearch: {} }],
        thinkingConfig: { thinkingBudget: 0 },
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            movies: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  title: { type: Type.STRING },
                  year: { type: Type.STRING },
                  averageRating: { type: Type.STRING },
                  synopsis: { type: Type.STRING },
                  posterUrl: { type: Type.STRING },
                  watchLinks: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        name: { type: Type.STRING },
                        url: { type: Type.STRING }
                      },
                      required: ["name", "url"]
                    }
                  },
                  letterboxdUrl: { type: Type.STRING }
                },
                required: ["title", "year", "averageRating", "synopsis", "posterUrl", "watchLinks", "letterboxdUrl"]
              }
            }
          },
          required: ["movies"]
        }
      },
    });

    const text = response.text;
    if (!text) throw new Error("Connection failed. Try again.");
    
    const jsonResponse = JSON.parse(text);
    if (!jsonResponse.movies || jsonResponse.movies.length === 0) {
      throw new Error(`No unwatched gems found for "${targetUser}".`);
    }

    const sources = response.candidates?.[0]?.groundingMetadata?.groundingChunks?.map((chunk: any) => ({
      title: chunk.web?.title,
      uri: chunk.web?.uri
    })) || [];

    return {
      movies: jsonResponse.movies,
      sources: sources
    };
  } catch (error: any) {
    console.error("Gemini Error:", error);
    throw new Error(error.message || "Failed to analyze profile.");
  }
};
