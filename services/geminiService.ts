
import { GoogleGenAI, Type } from "@google/genai";
import { LevelData } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const LEVEL_THEMES = [
  "Bible Heroes",
  "Brave Women of the Bible",
  "The First Families",
  "Leaders and Kings",
  "Friends of Jesus",
  "Strong Giants and Small Boys",
  "Faithful Prophets",
  "Miracle Workers",
  "The Disciples",
  "Parable Characters"
];

export async function generateLevel(levelNumber: number, avoidNames: string[] = []): Promise<LevelData> {
  const theme = LEVEL_THEMES[(levelNumber - 1) % LEVEL_THEMES.length];
  
  // Keep it simple for kids: fewer words and shorter names
  const wordCount = levelNumber <= 2 ? 4 : 5;
  const gridSize = levelNumber <= 2 ? 8 : 10;

  const avoidListString = avoidNames.length > 0 ? `Avoid using these names if possible: ${avoidNames.join(', ')}.` : "";

  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `Generate a Bible Word Search level for kids/beginners. 
    Theme: "${theme}" (Level ${levelNumber}).
    ${avoidListString}
    
    Rules:
    1. Pick ${wordCount} very famous Bible character names (e.g., NOAH, MARY, DAVID).
    2. Names should be mostly short (4-7 letters).
    3. Provide very simple, storybook-style educational details for each character.
    4. Ensure variety: pick characters that haven't been featured recently. 
    5. Include common names and variations (e.g. from different cultures including Nigerian spellings if applicable, like 'Olu' prefixes for related themes, but mostly stick to standard biblical names).
    
    Return JSON with:
    - title: Friendly level name
    - description: A short welcoming sentence
    - words: Array of {id, word (UPPERCASE), meaning, origin, story}`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING },
          description: { type: Type.STRING },
          words: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                id: { type: Type.STRING },
                word: { type: Type.STRING },
                meaning: { type: Type.STRING },
                origin: { type: Type.STRING },
                story: { type: Type.STRING }
              },
              required: ["id", "word", "meaning", "origin", "story"]
            }
          }
        },
        required: ["title", "description", "words"]
      }
    }
  });

  const data = JSON.parse(response.text);
  return {
    ...data,
    levelNumber,
    gridSize
  } as LevelData;
}
