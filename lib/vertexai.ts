import { createVertex } from '@ai-sdk/google-vertex';
import { generateObject } from 'ai';
import { z } from 'zod';

// Vertex AI configuration for Google Cloud Platform
const projectId = process.env.GOOGLE_CLOUD_PROJECT_ID || "";
const location = process.env.GOOGLE_CLOUD_LOCATION || "us-central1";
const model = process.env.VERTEX_AI_MODEL || "gemini-2.5-flash";

// Parse credentials function with error handling
function getCredentials() {
  const jsonString = process.env.GCP_SERVICE_ACCOUNT_JSON;
  
  if (!jsonString) {
    return undefined;
  }

  try {
    return JSON.parse(jsonString);
  } catch (error) {
    console.error("Failed to parse GCP_SERVICE_ACCOUNT_JSON:", error);
    throw new Error(
      "Invalid GCP_SERVICE_ACCOUNT_JSON format. Please ensure it's a valid JSON string. " +
      "Common issue: Make sure the JSON is properly escaped and on a single line."
    );
  }
}

// Initialize Vertex AI with credentials
function getVertex() {
  const credentials = getCredentials();
  
  return createVertex({
    project: projectId,
    location: location,
    // Pass the credentials directly here
    googleAuthOptions: credentials ? {
      credentials: credentials,
    } : undefined,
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
 * Generate flashcards using Vertex AI with Vercel AI SDK
 * This is a server-side only function
 * Requires GOOGLE_CLOUD_PROJECT_ID and GCP_SERVICE_ACCOUNT_JSON environment variables
 */
export async function generateFlashcards(
  content: string,
  userPrompt: string = ""
): Promise<Array<{ question: string; answer: string }>> {
  if (!projectId) {
    throw new Error("GOOGLE_CLOUD_PROJECT_ID environment variable is not set");
  }

  if (!process.env.GCP_SERVICE_ACCOUNT_JSON) {
    throw new Error(
      "GCP_SERVICE_ACCOUNT_JSON environment variable is not set. " +
      "Please add your service account JSON to .env.local"
    );
  }

  const prompt = `You are an expert tutor creating study flashcards. 

CRITICAL INSTRUCTION: Generate the flashcards in the SAME LANGUAGE as the input content. If the content is in Spanish, generate Spanish flashcards. If it's in English, generate English flashcards, etc.

${userPrompt ? `User's specific instructions: ${userPrompt}\n\n` : ""}

Content to create flashcards from:
${content}

Generate between 5-15 flashcards depending on the content length. Focus on key concepts, definitions, and important facts. Remember: USE THE SAME LANGUAGE AS THE INPUT CONTENT.`;

  try {
    const vertexInstance = getVertex();
    
    const { object } = await generateObject({
      model: vertexInstance(model),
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
      if (error.message.includes("credentials") ||
          error.message.includes("authentication") ||
          error.message.includes("UNAUTHENTICATED")) {
        throw new Error("Authentication failed. Please check your GCP_SERVICE_ACCOUNT_JSON environment variable.");
      }

      // Handle permission errors
      if (error.message.includes("403") || 
          error.message.includes("permission") ||
          error.message.includes("PERMISSION_DENIED")) {
        throw new Error("Permission denied. Please ensure your service account has 'Vertex AI User' role.");
      }

      // Handle model errors
      if (error.message.includes("404") || 
          error.message.includes("model not found") ||
          error.message.includes("NOT_FOUND")) {
        throw new Error(`Model not found: ${model}. Please check your VERTEX_AI_MODEL environment variable.`);
      }

      // Handle project errors
      if (error.message.includes("project")) {
        throw new Error(`Project error: Please verify GOOGLE_CLOUD_PROJECT_ID is correct: ${projectId}`);
      }

      throw error;
    }

    throw new Error("Failed to generate flashcards. Please check your Vertex AI configuration.");
  }
}