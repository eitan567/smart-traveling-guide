import React, { useState, useEffect } from 'react';
import { HomeIcon } from './components/icons/HomeIcon';
import { PhotoIcon } from './components/icons/PhotoIcon';
import { MapIcon } from './components/icons/MapIcon';
import { ListBulletIcon } from './components/icons/ListBulletIcon';
import { SearchIcon } from './components/icons/SearchIcon';

import HomeScreen from './screens/HomeScreen';
import ImageAnalysisScreen from './screens/ImageAnalysisScreen';
import LocationAnalysisScreen from './screens/LocationAnalysisScreen';
import MapPlannerScreen from './screens/MapPlannerScreen';
import MyTripsScreen from './screens/MyTripsScreen';

import type { SavedItem, SavedLandmark, SavedItinerary } from './types';

export type Tab = 'home' | 'image' | 'location' | 'map' | 'trips';

function App() {
    const [activeTab, setActiveTab] = useState<Tab>('home');
    const [savedItems, setSavedItems] = useState<SavedItem[]>([]);
    const [activeView, setActiveView] = useState<React.ReactNode | null>(null);

    useEffect(() => {
        try {
            const items = localStorage.getItem('savedTrips');
            if (items) {
                setSavedItems(JSON.parse(items));
            }
        } catch (error) {
            console.error("Failed to load saved trips from localStorage", error);
            setSavedItems([]);
        }
    }, []);

    // FIX: Correctly typed the `item` parameter to handle the discriminated union properly.
    // `Omit<SavedItem, ...>` was losing properties because Omit doesn't distribute over unions.
    // Using `Omit<SavedLandmark, ...> | Omit<SavedItinerary, ...>` preserves the properties
    // needed for type narrowing.
    const saveItem = (item: Omit<SavedLandmark, 'id' | 'savedAt'> | Omit<SavedItinerary, 'id' | 'savedAt'>) => {
        let newItem: SavedItem;
        if (item.type === 'landmark') {
            newItem = {
                id: `item_${Date.now()}`,
                savedAt: new Date().toISOString(),
                type: 'landmark',
                landmark: item.landmark,
                audioData: item.audioData,
            };
        } else {
            newItem = {
                id: `item_${Date.now()}`,
                savedAt: new Date().toISOString(),
                type: 'itinerary',
                itinerary: item.itinerary,
                sources: item.sources,
            };
        }
        const updatedItems = [newItem, ...savedItems];
        setSavedItems(updatedItems);
        localStorage.setItem('savedTrips', JSON.stringify(updatedItems));
        setActiveView(null); 
        setActiveTab('trips');
    };

    const deleteItem = (id: string) => {
        const updatedItems = savedItems.filter(item => item.id !== id);
        setSavedItems(updatedItems);
        localStorage.setItem('savedTrips', JSON.stringify(updatedItems));
    };
    
    const handleSetView = (view: React.ReactNode) => {
        setActiveView(view);
    };

    const renderContent = () => {
        if (activeView) {
            return activeView;
        }

        switch (activeTab) {
            case 'home':
                return <HomeScreen savedItems={savedItems} setActiveView={handleSetView} />;
            case 'image':
                return <ImageAnalysisScreen onSave={saveItem} setActiveView={handleSetView} />;
            case 'location':
                return <LocationAnalysisScreen onSave={saveItem} setActiveView={handleSetView} />;
            case 'map':
                return <MapPlannerScreen onSave={saveItem} setActiveView={handleSetView} />;
            case 'trips':
                return <MyTripsScreen savedItems={savedItems} deleteItem={deleteItem} setActiveView={handleSetView}/>;
            default:
                return <HomeScreen savedItems={savedItems} setActiveView={handleSetView} />;
        }
    };
    
    return (
        <div className="bg-slate-950 text-white h-screen w-screen flex flex-col font-sans">
            <main className="flex-1 overflow-y-auto p-4">
                <div className="w-full max-w-2xl mx-auto">
                   {renderContent()}
                </div>
            </main>
            
            {/* Bottom Tab Navigator */}
            {!activeView && (
                <nav className="w-full bg-slate-900 border-t border-slate-800 grid grid-cols-5">
                    <TabButton
                        label="הטיולים שלי"
                        Icon={ListBulletIcon}
                        isActive={activeTab === 'trips'}
                        onClick={() => setActiveTab('trips')}
                    />
                     <TabButton
                        label="תכנון מסלול"
                        Icon={MapIcon}
                        isActive={activeTab === 'map'}
                        onClick={() => setActiveTab('map')}
                    />
                    <TabButton
                        label="מיקום"
                        Icon={SearchIcon}
                        isActive={activeTab === 'location'}
                        onClick={() => setActiveTab('location')}
                    />
                    <TabButton
                        label="ניתוח תמונה"
                        Icon={PhotoIcon}
                        isActive={activeTab === 'image'}
                        onClick={() => setActiveTab('image')}
                    />
                    <TabButton
                        label="בית"
                        Icon={HomeIcon}
                        isActive={activeTab === 'home'}
                        onClick={() => setActiveTab('home')}
                    />
                </nav>
            )}
        </div>
    );
}

interface TabButtonProps {
    label: string;
    Icon: React.FC<React.SVGProps<SVGSVGElement>>;
    isActive: boolean;
    onClick: () => void;
}

const TabButton: React.FC<TabButtonProps> = ({ label, Icon, isActive, onClick }) => {
    const activeClass = isActive ? 'text-cyan-400' : 'text-slate-400';
    return (
        <button
            onClick={onClick}
            className={`flex flex-col items-center justify-center pt-2 pb-1 w-full transition-colors duration-200 hover:bg-slate-800 ${activeClass}`}
        >
            <Icon className="w-7 h-7 mb-1" />
            <span className="text-xs font-medium">{label}</span>
        </button>
    );
};

export default App;