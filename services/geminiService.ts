import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

// Unified response schema for both random and specific category generation
const gameDataSchema = {
  type: Type.OBJECT,
  properties: {
    category: { type: Type.STRING },
    civilianWord: { type: Type.STRING },
    mrWhiteWord: { type: Type.STRING },
  },
  required: ["category", "civilianWord", "mrWhiteWord"],
};

export const generateGameData = async (categoryInput: string): Promise<{ category: string; civilianWord: string; mrWhiteWord: string }> => {
  try {
    const isRandom = categoryInput === 'Random' || categoryInput === 'AI Surprise' || !categoryInput;
    const model = "gemini-2.5-flash";
    
    let prompt = "";
    if (isRandom) {
      prompt = `Generate a random category and two distinct but related words for a social deduction game (like 'Undercover') tailored for a teen/adult audience.
      
      The goal is to create a fun, medium-difficulty game. The words should be in the same specific sub-category so they share general traits, but they must be clearly different objects or concepts. 
      
      Avoid synonyms or extremely similar variations (do NOT do "Dolphin" vs "Porpoise" or "Sympathy" vs "Empathy"). 
      Instead, choose things that share a context but have distinct physical features or uses.

      Examples of good difficulty:
      - "Lion" vs "Tiger" (Both big cats, but different stripes/manes)
      - "Guitar" vs "Violin" (Both string instruments, but different sizes/playing styles)
      - "Tennis" vs "Badminton" (Both racket sports, different ball/shuttlecock)
      - "Pizza" vs "Burger" (Both junk food, different shapes)
      - "Superman" vs "Batman" (Both superheroes, one has powers, one doesn't)

      Requirements:
      - 'civilianWord': The main word for the majority.
      - 'mrWhiteWord': The impostor word. 
      - 'category': The category of the words.`;
    } else {
      prompt = `For the category "${categoryInput}", generate two distinct but related words for a social deduction game tailored for a teen/adult audience.
      
      The goal is to create a fun, medium-difficulty game. The words should be in this category and share general traits, but must be clearly different objects or concepts.
      
      Avoid synonyms or extremely similar variations. Choose things that share a context but have distinct features.
      
      Requirements:
      - 'civilianWord': A common word in this category.
      - 'mrWhiteWord': An impostor word.
      - Return the category name as "${categoryInput}".`;
    }

    const response = await ai.models.generateContent({
      model,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: gameDataSchema,
        temperature: 1.0, // Higher temperature for more creative/distinct pairings
      },
    });

    const json = JSON.parse(response.text || '{}');
    
    // Validation / Fallback
    if (!json.civilianWord || !json.mrWhiteWord) {
      throw new Error("Invalid response format");
    }

    return json;
  } catch (error) {
    console.error("Gemini API Error:", error);
    return { 
      category: "Food", 
      civilianWord: "Pizza", 
      mrWhiteWord: "Hamburger" 
    };
  }
};