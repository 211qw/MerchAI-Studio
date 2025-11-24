import { GoogleGenAI } from "@google/genai";

// Initialize the client with the API key from the environment
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const MODEL_NAME = 'gemini-2.5-flash-image';

/**
 * Helper to strip the Data URI prefix if present
 */
const cleanBase64 = (base64: string) => {
  return base64.replace(/^data:image\/(png|jpeg|jpg|webp);base64,/, '');
};

/**
 * Generates an initial product mockup based on a logo and product type.
 */
export const generateProductMockup = async (
  logoBase64: string,
  productType: string
): Promise<string> => {
  const cleanedLogo = cleanBase64(logoBase64);
  
  const prompt = `
    Create a high-quality, photorealistic product shot of a plain white ${productType}.
    Apply the provided logo onto the product naturally and realistically.
    The logo should be clearly visible, centered, and follow the curvature and texture of the ${productType}.
    Use professional studio lighting. 
    Return a high-resolution image.
  `;

  try {
    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: 'image/png',
              data: cleanedLogo,
            },
          },
          {
            text: prompt,
          },
        ],
      },
    });

    // Extract the image from the response
    // Note: Response structure for image generation can vary, checking parts.
    const candidates = response.candidates;
    if (candidates && candidates[0]?.content?.parts) {
      for (const part of candidates[0].content.parts) {
        if (part.inlineData && part.inlineData.data) {
          return `data:image/png;base64,${part.inlineData.data}`;
        }
      }
    }

    throw new Error("No image data returned from Gemini.");
  } catch (error: any) {
    console.error("Gemini Generation Error:", error);
    throw new Error(error.message || "Failed to generate mockup.");
  }
};

/**
 * Edits an existing mockup based on a text prompt.
 */
export const editMockup = async (
  currentImageBase64: string,
  editPrompt: string
): Promise<string> => {
  const cleanedImage = cleanBase64(currentImageBase64);

  const prompt = `
    Edit the provided product image. ${editPrompt}.
    Maintain the overall product shape and the logo visibility unless instructed otherwise.
    Ensure the result remains photorealistic.
  `;

  try {
    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: 'image/png', // Assuming PNG for internal state
              data: cleanedImage,
            },
          },
          {
            text: prompt,
          },
        ],
      },
    });

    const candidates = response.candidates;
    if (candidates && candidates[0]?.content?.parts) {
      for (const part of candidates[0].content.parts) {
        if (part.inlineData && part.inlineData.data) {
          return `data:image/png;base64,${part.inlineData.data}`;
        }
      }
    }

    throw new Error("No image data returned from Gemini during edit.");
  } catch (error: any) {
    console.error("Gemini Edit Error:", error);
    throw new Error(error.message || "Failed to edit mockup.");
  }
};
