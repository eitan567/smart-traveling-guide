import React, { useState } from 'react';
import { ImageUploader } from '../components/ImageUploader';
import { LandmarkResult } from '../components/LandmarkResult';
import { analyzeImage } from '../services/geminiService';
import { fileToBase64 } from '../utils/fileUtils';
import { PhotoIcon } from '../components/icons/PhotoIcon';
import type { SavedLandmark, SavedItinerary } from '../types';

interface ImageAnalysisScreenProps {
    // FIX: Corrected the type for the onSave prop to be a distributive union, matching the signature in App.tsx.
    onSave: (item: Omit<SavedLandmark, 'id' | 'savedAt'> | Omit<SavedItinerary, 'id' | 'savedAt'>) => void;
    setActiveView: (view: React.ReactNode | null) => void;
}

const ImageAnalysisScreen: React.FC<ImageAnalysisScreenProps> = ({ onSave, setActiveView }) => {
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleImageUpload = async (file: File) => {
        setIsLoading(true);
        setError(null);
        try {
            const base64Image = await fileToBase64(file);
            const { landmark, audioBase64 } = await analyzeImage(base64Image, file.type);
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
                <h2 className="text-2xl font-bold mb-4 flex items-center gap-3"><PhotoIcon className="w-7 h-7 text-cyan-400"/> ניתוח אתר לפי תמונה</h2>
                {error && <p className="text-red-400 my-2">{error}</p>}
                <ImageUploader onImageUpload={handleImageUpload} isLoading={isLoading} />
            </div>
        </div>
    );
};

export default ImageAnalysisScreen;