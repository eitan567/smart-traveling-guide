import React, { useState } from 'react';
import { LandmarkResult } from '../components/LandmarkResult';
import { analyzeLocationByName } from '../services/geminiService';
import { SearchIcon } from '../components/icons/SearchIcon';
import type { SavedLandmark, SavedItinerary } from '../types';
import { Spinner } from '../components/Spinner';

interface LocationAnalysisScreenProps {
    // FIX: Corrected the type for the onSave prop to be a distributive union, matching the signature in App.tsx.
    onSave: (item: Omit<SavedLandmark, 'id' | 'savedAt'> | Omit<SavedItinerary, 'id' | 'savedAt'>) => void;
    setActiveView: (view: React.ReactNode | null) => void;
}

const LocationAnalysisScreen: React.FC<LocationAnalysisScreenProps> = ({ onSave, setActiveView }) => {
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [locationName, setLocationName] = useState('');

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!locationName.trim()) {
            setError("יש להזין שם של מקום.");
            return;
        }

        setIsLoading(true);
        setError(null);
        try {
            const { landmark, audioBase64 } = await analyzeLocationByName(locationName);
            setActiveView(
                <LandmarkResult
                    landmark={landmark}
                    audioBase64={audioBase64}
                    onReset={() => setActiveView(null)}
                    onSave={() => {
                        onSave({ type: 'landmark', landmark, audioData: audioBase64 });
                    }}
                />
            );
        } catch (err: any) {
            setError(err.message || 'An unknown error occurred.');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="space-y-6 animate-fade-in">
            <div className="p-4 bg-slate-900/70 rounded-lg border border-slate-800">
                <h2 className="text-2xl font-bold mb-4 flex items-center gap-3"><SearchIcon className="w-7 h-7 text-cyan-400"/> ניתוח לפי מיקום</h2>
                
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label htmlFor="location-name" className="block text-md font-medium text-slate-300 mb-2">
                            הזינו שם של אתר, עיר או מקום
                        </label>
                        <input
                            id="location-name"
                            type="text"
                            value={locationName}
                            onChange={(e) => setLocationName(e.target.value)}
                            placeholder="לדוגמה: מגדל אייפל, פריז"
                            className="w-full px-4 py-2 bg-slate-800 border border-slate-600 rounded-lg focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 transition-colors"
                            disabled={isLoading}
                        />
                    </div>
                    <button 
                        type="submit"
                        className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-cyan-600 hover:bg-cyan-500 rounded-lg font-semibold transition-colors disabled:opacity-50"
                        disabled={isLoading}
                    >
                        {isLoading ? <Spinner /> : <SearchIcon className="w-5 h-5" />}
                        {isLoading ? 'מנתח מיקום...' : 'נתח מיקום'}
                    </button>
                </form>
                {error && <p className="text-red-400 my-2 text-center">{error}</p>}
            </div>
        </div>
    );
};

export default LocationAnalysisScreen;