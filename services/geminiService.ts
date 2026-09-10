import { GoogleGenAI } from "@google/genai";

// Post and comment-stack generation moved to Claude — see services/claudeService.ts
// and server/index.js. Gemini is kept here only for image and video generation,
// since Claude has no equivalent to Imagen or Veo.

if (!process.env.API_KEY) {
    throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const generateViralImage = async (topic: string, style: string): Promise<string> => {
  try {
    const imagePrompt = `A visually stunning, high-quality social media image about "${topic}" in a "${style}" style. The image should be eye-catching and relevant to the topic. Aspect ratio 1:1.`;

    const response = await ai.models.generateImages({
        model: 'imagen-4.0-generate-001',
        prompt: imagePrompt,
        config: {
          numberOfImages: 1,
          outputMimeType: 'image/jpeg',
          aspectRatio: '1:1',
        },
    });

    if (!response.generatedImages || response.generatedImages.length === 0) {
        throw new Error("Image generation failed to produce an image.");
    }

    const base64ImageBytes: string = response.generatedImages[0].image.imageBytes;
    return `data:image/jpeg;base64,${base64ImageBytes}`;

  } catch (error) {
    console.error("Error generating viral image:", error);
    throw new Error("Failed to generate the image.");
  }
};

const videoLoadingMessages = [
    "Directing your viral video...",
    "Rendering cinematic shots...",
    "Syncing audio and visuals...",
    "Adding the final touches...",
    "Preparing for the premiere...",
];

export const generateViralVideo = async (topic: string, style: string, onProgress: (message: string) => void): Promise<string> => {
  try {
    const videoPrompt = `A visually captivating short-form social media video about "${topic}" in a "${style}" style. The video should be dynamic and engaging to grab attention immediately.`;

    onProgress(videoLoadingMessages[0]);
    let operation = await ai.models.generateVideos({
        model: 'veo-2.0-generate-001',
        prompt: videoPrompt,
        config: {
            numberOfVideos: 1,
        }
    });

    let messageIndex = 1;
    while (!operation.done) {
        onProgress(videoLoadingMessages[messageIndex % videoLoadingMessages.length]);
        messageIndex++;
        await new Promise(resolve => setTimeout(resolve, 10000)); // Poll every 10 seconds
        operation = await ai.operations.getVideosOperation({ operation: operation });
    }

    const downloadLink = operation.response?.generatedVideos?.[0]?.video?.uri;

    if (!downloadLink) {
        throw new Error("Video generation completed, but no download link was found.");
    }

    const videoResponse = await fetch(`${downloadLink}&key=${process.env.API_KEY}`);
    if (!videoResponse.ok) {
        throw new Error("Failed to fetch the generated video file.");
    }
    const videoBlob = await videoResponse.blob();
    return URL.createObjectURL(videoBlob);

  } catch (error) {
    console.error("Error generating viral video:", error);
    throw new Error("Failed to generate the video.");
  }
};
