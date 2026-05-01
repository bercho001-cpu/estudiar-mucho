import mammoth from "mammoth";

/**
 * Parse PDF file and extract text content
 */
export async function parsePDF(buffer: Buffer): Promise<string> {
  try {
    // Use pdf-parse-fork (maintained fork without debug test code)
    const pdfParse = (await import("pdf-parse-fork")).default;
    
    // Parse the PDF - returns a promise with { text, numpages, info, metadata, version }
    const data = await pdfParse(buffer);
    
    // Return the extracted text
    return data.text || "";
  } catch (error) {
    console.error("Error parsing PDF:", error);
    throw new Error("Failed to parse PDF file");
  }
}

/**
 * Parse DOCX file and extract text content
 */
export async function parseDOCX(buffer: Buffer): Promise<string> {
  try {
    const result = await mammoth.extractRawText({ buffer });
    return result.value;
  } catch (error) {
    console.error("Error parsing DOCX:", error);
    throw new Error("Failed to parse DOCX file");
  }
}

/**
 * Parse PPTX file and extract text content
 * Note: This is a basic implementation. For better PPTX parsing,
 * consider using a more specialized library
 */
export async function parsePPTX(buffer: Buffer): Promise<string> {
  try {
    // For PPTX, we'll use a simplified approach
    // Convert buffer to text and extract readable content
    const JSZip = (await import("jszip")).default;
    const zip = await JSZip.loadAsync(buffer);
    
    let text = "";
    const slideFiles: string[] = [];
    
    // Find all slide XML files
    zip.forEach((relativePath) => {
      if (relativePath.startsWith("ppt/slides/slide") && relativePath.endsWith(".xml")) {
        slideFiles.push(relativePath);
      }
    });
    
    // Sort slides numerically
    slideFiles.sort((a, b) => {
      const numA = parseInt(a.match(/\d+/)?.[0] || "0");
      const numB = parseInt(b.match(/\d+/)?.[0] || "0");
      return numA - numB;
    });
    
    // Extract text from each slide
    for (const slideFile of slideFiles) {
      const slideContent = await zip.file(slideFile)?.async("string");
      if (slideContent) {
        // Extract text between <a:t> tags (text content in PPTX)
        const textMatches = slideContent.matchAll(/<a:t>(.*?)<\/a:t>/g);
        for (const match of textMatches) {
          text += match[1] + " ";
        }
        text += "\n\n";
      }
    }
    
    return text.trim();
  } catch (error) {
    console.error("Error parsing PPTX:", error);
    throw new Error("Failed to parse PPTX file");
  }
}

/**
 * Parse file based on its type
 */
export async function parseFile(
  buffer: Buffer,
  mimeType: string
): Promise<string> {
  if (mimeType === "application/pdf") {
    return parsePDF(buffer);
  } else if (
    mimeType ===
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document" ||
    mimeType === "application/msword"
  ) {
    return parseDOCX(buffer);
  } else if (
    mimeType ===
      "application/vnd.openxmlformats-officedocument.presentationml.presentation" ||
    mimeType === "application/vnd.ms-powerpoint"
  ) {
    return parsePPTX(buffer);
  } else {
    throw new Error(`Unsupported file type: ${mimeType}`);
  }
}