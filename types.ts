export interface Landmark {
  name: string;
  description: string;
  facts: string[];
  lat?: number;
  lng?: number;
}

export interface ItineraryStop {
    name: string;
    description: string;
    audioData?: string; // base64 audio data
    lat?: number;
    lng?: number;
}

export interface Itinerary {
    title:string;
    summary: string;
    stops: ItineraryStop[];
}

export interface GroundingChunk {
    web: {
        uri: string;
        title: string;
    };
}

export interface SavedLandmark {
  id: string;
  savedAt: string;
  type: 'landmark';
  landmark: Landmark;
  audioData: string; // base64 audio data
}

export interface SavedItinerary {
  id: string;
  savedAt: string;
  type: 'itinerary';
  itinerary: Itinerary;
  sources: GroundingChunk[];
}

export type SavedItem = SavedLandmark | SavedItinerary;