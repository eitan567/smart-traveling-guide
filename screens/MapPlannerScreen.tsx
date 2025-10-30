import React, { useState } from 'react';
import { ItineraryResult } from '../components/ItineraryResult';
import { MapPlanner } from '../components/MapPlanner';
import { createMultiStopTripPlan } from '../services/geminiService';
import { MapIcon } from '../components/icons/MapIcon';
import type { SavedLandmark, SavedItinerary } from '../types';

interface MapPlannerScreenProps {
    // FIX: Corrected the type for the onSave prop to be a distributive union, matching the signature in App.tsx.
    onSave: (item: Omit<SavedLandmark, 'id' | 'savedAt'> | Omit<SavedItinerary, 'id' | 'savedAt'>) => void;
    setActiveView: (view: React.ReactNode | null) => void;
}

const MapPlannerScreen: React.FC<MapPlannerScreenProps> = ({ onSave, setActiveView }) => {
    const [isLoading, setIsLoading] = useState(false);
    
    const handlePlanTrip = async (stops: { name: string; lat: number; lng: number }[], days: number) => {
        setIsLoading(true);
        try {
            const { itinerary, sources } = await createMultiStopTripPlan(stops, days);
             setActiveView(
                <ItineraryResult
                    itinerary={itinerary}
                    sources={sources}
                    isLoading={false}
                    error={null}
                    onReset={() => setActiveView(null)}
                    onSave={() => {
                        onSave({ type: 'itinerary', itinerary, sources });
                    }}
                />
            );
        } catch (err: any) {
             setActiveView(
                <ItineraryResult
                    itinerary={null}
                    sources={[]}
                    isLoading={false}
                    error={err.message || 'An unknown error occurred.'}
                    onReset={() => setActiveView(null)}
                    onSave={() => {}}
                />
            );
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="space-y-6 animate-fade-in">
            <div className="p-4 bg-slate-900/70 rounded-lg border border-slate-800">
                <h2 className="text-2xl font-bold mb-4 flex items-center gap-3"><MapIcon className="w-7 h-7 text-purple-400"/> תכנון מסלול על מפה</h2>
                <MapPlanner onPlan={handlePlanTrip} isLoading={isLoading} />
            </div>
        </div>
    );
};

export default MapPlannerScreen;