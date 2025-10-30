import React from 'react';
import type { SavedItem } from '../types';
import { LandmarkResult } from '../components/LandmarkResult';
import { ItineraryResult } from '../components/ItineraryResult';
import { TrashIcon } from '../components/icons/TrashIcon';
import { MapIcon } from '../components/icons/MapIcon';
import { PhotoIcon } from '../components/icons/PhotoIcon';

interface MyTripsScreenProps {
    savedItems: SavedItem[];
    deleteItem: (id: string) => void;
    setActiveView: (view: React.ReactNode) => void;
}

const MyTripsScreen: React.FC<MyTripsScreenProps> = ({ savedItems, deleteItem, setActiveView }) => {

    const viewItem = (item: SavedItem) => {
        if (item.type === 'landmark') {
            setActiveView(
                <LandmarkResult
                    landmark={item.landmark}
                    audioBase64={item.audioData}
                    onReset={() => setActiveView(null)}
                    onSave={() => {}} // Already saved, no action needed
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
                    onSave={() => {}} // Already saved, no action needed
                />
            );
        }
    };

    return (
        <div className="space-y-8 animate-fade-in">
             <div>
                <h1 className="text-4xl font-extrabold bg-clip-text text-transparent bg-gradient-to-r from-cyan-400 to-purple-500">
                    הטיולים השמורים שלי
                </h1>
                <p className="text-xl text-slate-300 mt-2">
                    כל ההרפתקאות שלך במקום אחד.
                </p>
            </div>
            
            {savedItems.length > 0 ? (
                 <div className="space-y-4">
                    {savedItems.map(item => (
                        <div key={item.id} className="p-4 bg-slate-900 rounded-lg border border-slate-800 flex items-center gap-4">
                             <div className="flex-shrink-0 w-12 h-12 bg-slate-800 rounded-lg flex items-center justify-center">
                                {item.type === 'landmark' ? <PhotoIcon className="w-7 h-7 text-cyan-400"/> : <MapIcon className="w-7 h-7 text-purple-400"/>}
                            </div>
                            <div className="flex-1 min-w-0">
                                <button onClick={() => viewItem(item)} className="text-right w-full">
                                    <h3 className="font-semibold text-lg text-slate-100 truncate">{item.type === 'landmark' ? item.landmark.name : item.itinerary.title}</h3>
                                    <p className="text-sm text-slate-400">
                                        נשמר ב- {new Date(item.savedAt).toLocaleDateString('he-IL')}
                                    </p>
                                </button>
                            </div>
                            <button 
                                onClick={() => deleteItem(item.id)} 
                                className="p-2 text-slate-500 hover:text-red-400 hover:bg-red-900/50 rounded-full transition-colors"
                                aria-label="מחק פריט"
                            >
                                <TrashIcon className="w-6 h-6" />
                            </button>
                        </div>
                    ))}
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

export default MyTripsScreen;