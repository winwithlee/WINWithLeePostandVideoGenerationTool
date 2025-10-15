import { GoogleGenAI, Type } from "@google/genai";

if (!process.env.API_KEY) {
    throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const generateViralPost = async (topic: string, style: string): Promise<string> => {
  try {
    const prompt = `
      Based on the topic "${topic}", write a viral social media post in a "${style}" style.
      The post MUST be short, punchy, and highly engaging.
      It MUST explicitly ask the audience to LIKE the post, COMMENT with their opinion, and SHARE it with someone who needs to see it.
      Format the output as plain text, ready to be copied and pasted. Do not use markdown.
    `;

    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
    });
    
    return response.text;
  } catch (error) {
    console.error("Error generating viral post:", error);
    throw new Error("Failed to generate the social media post.");
  }
};

export const generateCommentStack = async (topic: string, postContent: string, count: number): Promise<string[]> => {
    if (count <= 0) return [];
    try {
        const prompt = `
            Given the following social media post about "${topic}":
            ---
            ${postContent}
            ---
            Generate a stack of ${count} realistic, engaging, and varied comments that would appear under this post. The comments should reflect a range of user reactions (e.g., supportive, questioning, humorous, adding to the conversation).
        `;

        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.OBJECT,
                    properties: {
                        comments: {
                            type: Type.ARRAY,
                            items: {
                                type: Type.STRING,
                                description: "A single user comment."
                            },
                            description: `An array of exactly ${count} user comments.`
                        }
                    }
                }
            }
        });

        const jsonResponse = JSON.parse(response.text);
        return jsonResponse.comments || [];

    } catch (error) {
        console.error("Error generating comment stack:", error);
        throw new Error("Failed to generate the comment stack.");
    }
}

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