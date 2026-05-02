import { NextRequest, NextResponse } from "next/server";
import { parseFile } from "@/lib/fileParser";
import { generateFlashcards } from "@/lib/vertexai";

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get("file") as File;
    const customPrompt = formData.get("customPrompt") as string;

    if (!file) {
      return NextResponse.json(
        { error: "No file provided" },
        { status: 400 }
      );
    }

    // Convert file to buffer
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    // Determine file type from filename if MIME type is generic
    let mimeType = file.type;
    if (!mimeType || mimeType === "application/octet-stream") {
      const fileName = file.name.toLowerCase();
      if (fileName.endsWith(".pdf")) {
        mimeType = "application/pdf";
      } else if (fileName.endsWith(".docx")) {
        mimeType = "application/vnd.openxmlformats-officedocument.wordprocessingml.document";
      } else if (fileName.endsWith(".doc")) {
        mimeType = "application/msword";
      } else if (fileName.endsWith(".pptx")) {
        mimeType = "application/vnd.openxmlformats-officedocument.presentationml.presentation";
      } else if (fileName.endsWith(".ppt")) {
        mimeType = "application/vnd.ms-powerpoint";
      }
    }

    // Parse file content
    let textContent: string;
    try {
      textContent = await parseFile(buffer, mimeType);
    } catch (error) {
      console.error("Error parsing file:", error);
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      return NextResponse.json(
        { error: `Failed to parse file: ${errorMessage}. Please ensure it's a valid document.` },
        { status: 400 }
      );
    }

    if (!textContent || textContent.trim().length === 0) {
      return NextResponse.json(
        { error: "No text content found in the file" },
        { status: 400 }
      );
    }

    // Generate flashcards using Google AI Studio
    let flashcards;
    try {
      flashcards = await generateFlashcards(textContent, customPrompt || "");
    } catch (error) {
      console.error("Error generating flashcards:", error);
      return NextResponse.json(
        {
          error:
            "Failed to generate flashcards. Please check your Google AI Studio configuration.",
        },
        { status: 500 }
      );
    }

    // Add IDs to flashcards
    const flashcardsWithIds = flashcards.map((card, index) => ({
      ...card,
      id: `flashcard-${Date.now()}-${index}`,
    }));

    return NextResponse.json({
      flashcards: flashcardsWithIds,
      fileName: file.name,
    });
  } catch (error) {
    console.error("Unexpected error:", error);
    return NextResponse.json(
      { error: "An unexpected error occurred" },
      { status: 500 }
    );
  }
}