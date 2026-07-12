import { GoogleGenAI, Type } from "@google/genai";
import { GenerationSettings, GenerationResult, InputMode } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

const SCHEMA = {
  type: Type.OBJECT,
  properties: {
    title: { type: Type.STRING, description: "An optimized, catchy, and SEO-friendly title." },
    summary: { type: Type.STRING, description: "A 2-4 sentence AI Overview style summary." },
    keyFacts: { 
      type: Type.ARRAY, 
      items: { type: Type.STRING },
      description: "A list of 3-5 key facts or quick insights."
    },
    article: { type: Type.STRING, description: "The main article content in Markdown format. Use '## Heading' for H2, '### Heading' for H3, and '#### Heading' for H4. Ensure there is a space after the '#' symbols. Strictly follow the requested heading counts. Use active voice throughout." },
    faqs: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          question: { type: Type.STRING },
          answer: { type: Type.STRING }
        },
        required: ["question", "answer"]
      },
      description: "A list of exactly 10 FAQs optimized for AI answer snippets, addressing real audience problems."
    },
    metaTitles: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          text: { type: Type.STRING },
          pxWidth: { type: Type.NUMBER, description: "Estimated pixel width (max 580px for titles)." }
        },
        required: ["text", "pxWidth"]
      },
      description: "3 variants of optimized meta titles."
    },
    metaDescriptions: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          text: { type: Type.STRING },
          pxWidth: { type: Type.NUMBER, description: "Estimated pixel width (max 920px for descriptions)." }
        },
        required: ["text", "pxWidth"]
      },
      description: "3 variants of optimized meta descriptions."
    },
    conclusion: { type: Type.STRING, description: "A concise concluding paragraph." },
    keywordSuggestions: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: "A list of 5-10 related keyword suggestions for SEO clustering."
    },
    sources: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING },
          url: { type: Type.STRING }
        },
        required: ["title", "url"]
      },
      description: "A list of trustworthy external sources used for data or recommended for further reading."
    }
  },
  required: ["title", "summary", "keyFacts", "article", "faqs", "metaTitles", "metaDescriptions", "conclusion", "keywordSuggestions", "sources"]
};

export async function generateAIContent(
  mode: InputMode,
  input: string,
  settings: GenerationSettings
): Promise<GenerationResult> {
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: [
      {
        role: "user",
        parts: [{
          text: `You are an expert SEO Content Strategist specializing in Google AI Overviews and modern search engines (Google & ChatGPT).
          
          TASK: Generate high-quality, authoritative content optimized for AI-driven search experiences.
          
          INPUT MODE: ${mode}
          INPUT CONTENT: ${input}
          
          SETTINGS:
          - AI Model Style: ${settings.model}
          - Target Length: ${settings.length}
          - Target Keywords: ${settings.keywords || "relevant industry terms"}
          - Structure Requirements: Exactly ${settings.h2Count} H2 headings, ${settings.h3Count} H3 headings, and ${settings.h4Count} H4 headings.
          
          CORE SEO GUIDELINES:
          1. Human-first, accurate, and actionable content.
          2. Use short paragraphs and bullet points.
          3. Include facts, numbers, and examples.
          4. Match user intent.
          5. USE ACTIVE VOICE in the entire content.
          6. ADDRESS REAL PROBLEMS: Identify and answer real questions and pain points the audience is facing.
          7. FAQs: Provide exactly 10 FAQs that solve common user problems.
          8. META VARIANTS: Provide 3 variants of optimized meta titles and 3 variants of meta descriptions, including estimated pixel widths.
          
          OUTPUT: Return a JSON object matching the requested schema.`
        }]
      }
    ],
    config: {
      responseMimeType: "application/json",
      responseSchema: SCHEMA,
      temperature: 0.7,
      tools: [{ googleSearch: {} }]
    }
  });

  const text = response.text;
  if (!text) throw new Error("No content generated");
  
  const parsedContent = JSON.parse(text) as GenerationResult;

  // Merge grounding metadata if available
  const groundingChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks;
  if (groundingChunks) {
    const groundingSources = groundingChunks
      .filter(chunk => chunk.web)
      .map(chunk => ({
        title: chunk.web?.title || "Source",
        url: chunk.web?.uri || ""
      }))
      .filter(s => s.url);
    
    const allSources = [...parsedContent.sources, ...groundingSources];
    const uniqueSources = Array.from(new Map(allSources.map(s => [s.url, s])).values());
    parsedContent.sources = uniqueSources;
  }

  return parsedContent;
}
