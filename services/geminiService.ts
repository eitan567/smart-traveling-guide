import { GoogleGenAI, Type, Modality } from "@google/genai";
import type { Itinerary, Landmark, GroundingChunk } from '../types';


const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });

const parseJson = <T>(text: string): T | null => {
    if (!text) return null;
    try {
        // The model sometimes returns JSON wrapped in ```json ... ```.
        const cleanedText = text.replace(/^```json\s*|```\s*$/g, '').trim();
        return JSON.parse(cleanedText);
    } catch (e) {
        console.error("Failed to parse JSON string:", text);
        return null;
    }
};

const landmarkSchema = {
    type: Type.OBJECT,
    properties: {
        isLandmark: { type: Type.BOOLEAN, description: 'True if the image contains a known landmark, false otherwise.' },
        name: { type: Type.STRING, description: "The name of the landmark. If not a landmark, a short description of the image." },
        description: { type: Type.STRING, description: "A concise, one-paragraph description of the landmark's history and significance." },
        facts: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: "An array of 3-5 interesting, little-known facts about the landmark."
        },
        lat: { type: Type.NUMBER, description: "The latitude of the landmark." },
        lng: { type: Type.NUMBER, description: "The longitude of the landmark." },
    },
    required: ['isLandmark', 'name', 'description', 'facts']
};


export const analyzeImage = async (base64Image: string, mimeType: string): Promise<{ landmark: Landmark; audioBase64: string; }> => {
    const imagePart = {
        inlineData: {
            data: base64Image,
            mimeType,
        },
    };
    
    const textPart = {
        text: `נתח את התמונה הזו. זהה את ציון הדרך, אם יש. ספק את שמו, תיאור קצר, 3-5 עובדות מעניינות, והקואורדינטות הגיאוגרפיות שלו (קו רוחב וקו אורך). אם זה לא ציון דרך, תאר את התמונה וספק עובדות ריקות וקואורדינטות ריקות. השב בעברית.`
    };

    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: [{ parts: [imagePart, textPart] }],
        config: {
            responseMimeType: 'application/json',
            responseSchema: landmarkSchema,
        }
    });

    const resultJson = parseJson<{ name: string; description: string; facts: string[], isLandmark: boolean; lat?: number; lng?: number; }>(response.text);
    if (!resultJson || !resultJson.isLandmark) {
        throw new Error("לא זוהה אתר מוכר בתמונה. נסו תמונה אחרת.");
    }

    const landmark: Landmark = {
        name: resultJson.name,
        description: resultJson.description,
        facts: resultJson.facts,
        lat: resultJson.lat,
        lng: resultJson.lng,
    };

    const ttsPrompt = `אמור בהתלהבות בעברית: ברוכים הבאים ל${landmark.name}! הנה קצת מידע עבורכם. ${landmark.description}`;
    
    const audioResponse = await ai.models.generateContent({
        model: "gemini-2.5-flash-preview-tts",
        contents: [{ parts: [{ text: ttsPrompt }] }],
        config: {
            responseModalities: [Modality.AUDIO],
            speechConfig: {
                voiceConfig: {
                    prebuiltVoiceConfig: { voiceName: 'Kore' },
                },
            },
        },
    });

    const audioBase64 = audioResponse.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;

    if (!audioBase64) {
        throw new Error("Failed to generate audio guide.");
    }
    
    return { landmark, audioBase64 };
};

export const analyzeLocationByName = async (locationName: string): Promise<{ landmark: Landmark; audioBase64: string; }> => {
    const prompt = `Provide information about the landmark or location: "${locationName}".
Respond ONLY with a JSON object with the following structure:
{
  "isLandmark": boolean,
  "name": string,
  "description": string,
  "facts": string[],
  "lat": number | null,
  "lng": number | null
}
If it is not a known landmark, return isLandmark as false and the other fields as empty strings/arrays or null.
The text content within the JSON must be in Hebrew.`;

    const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: prompt,
        config: {
            tools: [{ googleSearch: {} }],
        },
    });

    const resultJson = parseJson<{ name: string; description: string; facts: string[], isLandmark: boolean; lat?: number; lng?: number; }>(response.text);
    
    if (!resultJson || !resultJson.isLandmark) {
        throw new Error(`לא נמצא מידע עבור "${locationName}". נסו שם אחר.`);
    }

    const landmark: Landmark = {
        name: resultJson.name,
        description: resultJson.description,
        facts: resultJson.facts,
        lat: resultJson.lat,
        lng: resultJson.lng,
    };
    
    const ttsPrompt = `אמור בהתלהבות בעברית: ברוכים הבאים ל${landmark.name}! הנה קצת מידע עבורכם. ${landmark.description}`;
    const audioResponse = await ai.models.generateContent({
        model: "gemini-2.5-flash-preview-tts",
        contents: [{ parts: [{ text: ttsPrompt }] }],
        config: {
            responseModalities: [Modality.AUDIO],
            speechConfig: {
                voiceConfig: {
                    prebuiltVoiceConfig: { voiceName: 'Kore' },
                },
            },
        },
    });

    const audioBase64 = audioResponse.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;

    if (!audioBase64) {
        throw new Error("Failed to generate audio guide.");
    }

    return { landmark, audioBase64 };
};

const itinerarySchema = {
    type: Type.OBJECT,
    properties: {
        title: { type: Type.STRING, description: 'A creative and catchy title for the trip plan.' },
        summary: { type: Type.STRING, description: 'A short, one-paragraph summary of the overall trip.' },
        stops: {
            type: Type.ARRAY,
            items: {
                type: Type.OBJECT,
                properties: {
                    name: { type: Type.STRING, description: "The name of the location/stop." },
                    description: { type: Type.STRING, description: "A detailed paragraph describing the recommended activities and what to see at this stop." },
                    lat: { type: Type.NUMBER, description: "The latitude for this stop." },
                    lng: { type: Type.NUMBER, description: "The longitude for this stop." }
                },
                required: ['name', 'description', 'lat', 'lng']
            },
            description: "An array of stops, one for each major location in the itinerary."
        }
    },
    required: ['title', 'summary', 'stops']
};

export const createMultiStopTripPlan = async (stops: { name: string; lat: number; lng: number }[], days: number): Promise<{ itinerary: Itinerary; sources: GroundingChunk[] }> => {
    const stopsString = stops.map(stop => `${stop.name} (coordinates: ${stop.lat.toFixed(5)}, ${stop.lng.toFixed(5)})`).join('; ');
    const prompt = `Create a detailed travel itinerary for a ${days}-day trip in Israel.
The trip must include the following destinations: ${stopsString}.
For each destination, use its name and coordinates for precise identification.
Organize the stops logically. For each stop, provide a name, a detailed paragraph describing recommended activities, and its precise geographic coordinates (latitude and longitude).
The response must be in Hebrew.`;

    const groundedResponse = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: prompt,
        config: {
            tools: [{ googleSearch: {} }],
        },
    });

    const structuringPrompt = `Take the following travel itinerary text and convert it into a JSON object.
The JSON object should have the structure defined by this schema: ${JSON.stringify(itinerarySchema)}.
All text content in the JSON should be in Hebrew.
Here is the itinerary text:
---
${groundedResponse.text}
---
Respond ONLY with the JSON object.`;

    const structuredResponse = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: structuringPrompt,
        config: {
            responseMimeType: 'application/json',
            responseSchema: itinerarySchema,
        }
    });

    const itinerary = parseJson<Itinerary>(structuredResponse.text);

    if (!itinerary) {
        throw new Error("Failed to create a trip plan. The model returned an invalid format.");
    }

    const stopsWithAudio = await Promise.all(
        itinerary.stops.map(async (stop) => {
            try {
                const ttsPrompt = `אמור בעברית: ${stop.description}`;
                const audioResponse = await ai.models.generateContent({
                    model: "gemini-2.5-flash-preview-tts",
                    contents: [{ parts: [{ text: ttsPrompt }] }],
                    config: {
                        responseModalities: [Modality.AUDIO],
                        speechConfig: {
                            voiceConfig: {
                                prebuiltVoiceConfig: { voiceName: 'Kore' },
                            },
                        },
                    },
                });

                const audioBase64 = audioResponse.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
                return { ...stop, audioData: audioBase64 };
            } catch (error) {
                console.error(`Failed to generate audio for stop: ${stop.name}`, error);
                return { ...stop, audioData: undefined };
            }
        })
    );

    itinerary.stops = stopsWithAudio;
    
    const groundingMetadata = groundedResponse.candidates?.[0]?.groundingMetadata;
    const apiSources = (groundingMetadata?.groundingChunks as any[]) || [];
    const sources: GroundingChunk[] = apiSources
        .filter(c => c.web && c.web.uri && c.web.title)
        .map(c => ({ web: c.web }));

    return { itinerary, sources };
};