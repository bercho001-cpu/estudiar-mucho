import { createGoogleGenerativeAI } from '@ai-sdk/google';
import { generateObject } from 'ai';
import { z } from 'zod';

// Google AI Studio configuration
const apiKey = process.env.GOOGLE_GENERATIVE_AI_API_KEY || "";
const model = process.env.GOOGLE_AI_MODEL || "gemini-2.5-flash";

// Initialize Google AI with API key
function getGoogleAI() {
  if (!apiKey) {
    throw new Error(
      "GOOGLE_GENERATIVE_AI_API_KEY environment variable is not set. " +
      "Please add your API key from Google AI Studio to .env.local"
    );
  }
  
  return createGoogleGenerativeAI({
    apiKey: apiKey,
  });
}

// Define the flashcard schema
const flashcardSchema = z.object({
  flashcards: z.array(
    z.object({
      question: z.string(),
      answer: z.string(),
    })
  ),
});

/**
 * Generate flashcards using Google AI Studio with Vercel AI SDK
 * This is a server-side only function
 * Requires GOOGLE_GENERATIVE_AI_API_KEY environment variable
 */
export async function generateFlashcards(
  content: string,
  userPrompt: string = ""
): Promise<Array<{ question: string; answer: string }>> {
  const prompt = `You are an expert tutor creating study flashcards. 

CRITICAL INSTRUCTION: Generate the flashcards in the SAME LANGUAGE as the input content. If the content is in Spanish, generate Spanish flashcards. If it's in English, generate English flashcards, etc.

${userPrompt ? `User's specific instructions: ${userPrompt}\n\n` : ""}

Content to create flashcards from:
${content}

Generate between 5-15 flashcards depending on the content length. Focus on key concepts, definitions, and important facts. Remember: USE THE SAME LANGUAGE AS THE INPUT CONTENT.`;

  try {
    const googleAI = getGoogleAI();
    
    const { object } = await generateObject({
      model: googleAI(model),
      schema: flashcardSchema,
      prompt: prompt,
      maxRetries: 3,
    });

    if (!object.flashcards || object.flashcards.length === 0) {
      throw new Error("No flashcards were generated");
    }

    return object.flashcards;
  } catch (error: any) {
    console.error("Error generating flashcards:", error);

    if (error instanceof Error) {
      // Handle retry errors (rate limits)
      if (error.name === 'AI_RetryError' || error.message.includes("429")) {
        throw new Error("API quota exceeded or rate limit reached. Please try again later.");
      }

      // Handle authentication errors
      if (error.message.includes("API key") ||
          error.message.includes("authentication") ||
          error.message.includes("401") ||
          error.message.includes("UNAUTHENTICATED")) {
        throw new Error("Authentication failed. Please check your GOOGLE_GENERATIVE_AI_API_KEY environment variable.");
      }

      // Handle permission errors
      if (error.message.includes("403") || 
          error.message.includes("permission") ||
          error.message.includes("PERMISSION_DENIED")) {
        throw new Error("Permission denied. Please check your API key permissions in Google AI Studio.");
      }

      // Handle model errors
      if (error.message.includes("404") || 
          error.message.includes("model not found") ||
          error.message.includes("NOT_FOUND")) {
        throw new Error(`Model not found: ${model}. Please check your GOOGLE_AI_MODEL environment variable.`);
      }

      throw error;
    }

    throw new Error("Failed to generate flashcards. Please check your Google AI Studio configuration.");
  }
}