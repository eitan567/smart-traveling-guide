import React from 'react';
import type { SavedItem } from '../types';
import { LandmarkResult } from '../components/LandmarkResult';
import { ItineraryResult } from '../components/ItineraryResult';
import { MapIcon } from '../components/icons/MapIcon';
import { PhotoIcon } from '../components/icons/PhotoIcon';

interface HomeScreenProps {
    savedItems: SavedItem[];
    setActiveView: (view: React.ReactNode) => void;
}

const HomeScreen: React.FC<HomeScreenProps> = ({ savedItems, setActiveView }) => {

    const viewItem = (item: SavedItem) => {
        if (item.type === 'landmark') {
            setActiveView(
                <LandmarkResult
                    landmark={item.landmark}
                    audioBase64={item.audioData}
                    onReset={() => setActiveView(null)}
                    onSave={() => {}} // Already saved
                />
            );
        } else {
            setActiveView(
                <ItineraryResult
                    itinerary={item.itinerary}
                    sources={item.sources}
                    isLoading={false}
                    error={null}
                    onReset={() => setActiveView(null)}
                    onSave={() => {}} // Already saved
                />
            );
        }
    };

    return (
        <div className="space-y-8 animate-fade-in">
            <div>
                <h1 className="text-4xl font-extrabold bg-clip-text text-transparent bg-gradient-to-r from-cyan-400 to-purple-500">
                    ברוכים הבאים
                </h1>
                <p className="text-xl text-slate-300 mt-2">
                    מוכן לגלות את ההרפתקה הבאה שלך?
                </p>
            </div>

            {savedItems.length > 0 ? (
                <div>
                    <h2 className="text-2xl font-bold text-slate-200 mb-4">השמורים האחרונים שלך</h2>
                    <div className="space-y-4">
                        {savedItems.slice(0, 3).map(item => (
                            <button key={item.id} onClick={() => viewItem(item)} className="w-full text-right">
                                <div className="p-4 bg-slate-900 rounded-lg border border-slate-800 hover:border-cyan-500 transition-colors flex items-center gap-4">
                                     <div className="flex-shrink-0 w-10 h-10 bg-slate-800 rounded-lg flex items-center justify-center">
                                        {item.type === 'landmark' ? <PhotoIcon className="w-6 h-6 text-cyan-400"/> : <MapIcon className="w-6 h-6 text-purple-400"/>}
                                    </div>
                                    <div>
                                        <h3 className="font-semibold text-lg text-slate-100">{item.type === 'landmark' ? item.landmark.name : item.itinerary.title}</h3>
                                        <p className="text-sm text-slate-400">
                                            נשמר ב- {new Date(item.savedAt).toLocaleDateString('he-IL')}
                                        </p>
                                    </div>
                                </div>
                            </button>
                        ))}
                    </div>
                </div>
            ) : (
                <div className="text-center py-12 px-6 bg-slate-900 rounded-lg border border-slate-800">
                    <h3 className="text-xl font-semibold text-slate-200">עדיין אין לך טיולים שמורים</h3>
                    <p className="text-slate-400 mt-2">עבור ללשונית "תכנון חדש" כדי להתחיל!</p>
                </div>
            )}
        </div>
    );
};

export default HomeScreen;