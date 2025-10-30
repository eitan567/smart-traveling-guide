import React, { useState, useEffect, useRef } from 'react';
import { TrashIcon } from './icons/TrashIcon';
import { Spinner } from './Spinner';
import { MapIcon } from './icons/MapIcon';

// @ts-ignore - Leaflet is loaded from CDN
const L = window.L;

interface Stop {
    name: string;
    lat: number;
    lng: number;
}

interface MapPlannerProps {
    onPlan: (stops: Stop[], days: number) => void;
    isLoading: boolean;
}

export const MapPlanner: React.FC<MapPlannerProps> = ({ onPlan, isLoading }) => {
    const mapRef = useRef<any>(null);
    const [stops, setStops] = useState<Stop[]>([]);
    const [days, setDays] = useState(1);
    const [isGeocoding, setIsGeocoding] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const markersRef = useRef<any[]>([]);

    useEffect(() => {
        if (!mapRef.current) {
            const map = L.map('map').setView([31.7683, 35.2137], 7); // Center on Jerusalem
            L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
                attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            }).addTo(map);
            map.on('click', handleMapClick);
            mapRef.current = map;
        }
    }, []);

    const handleMapClick = async (e: any) => {
        if(isGeocoding || isLoading) return;

        const { lat, lng } = e.latlng;
        setIsGeocoding(true);
        setError(null);
        try {
            // Added English as a fallback language for wider coverage
            const response = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&accept-language=he,en`);
            if (!response.ok) {
                throw new Error('Failed to fetch location name.');
            }
            const data = await response.json();
            
            const addr = data.address || {};
            const poi = addr.tourism || addr.historic || addr.amenity || addr.shop || addr.office || addr.leisure || addr.building;
            const street = addr.road || addr.pedestrian;
            const city = addr.city || addr.town || addr.village;
            
            let descriptiveName = poi;
            if (!descriptiveName) {
                descriptiveName = street;
            }

            if (descriptiveName && city && !descriptiveName.includes(city)) {
                descriptiveName = `${descriptiveName}, ${city}`;
            }

            if (!descriptiveName && data.display_name) {
                descriptiveName = data.display_name.split(',').slice(0, 2).join(', ');
            }
            
            if (descriptiveName && !stops.some(stop => stop.name === descriptiveName)) {
                setStops(prevStops => [...prevStops, { name: descriptiveName, lat, lng }]);
                const marker = L.marker([lat, lng]).addTo(mapRef.current);
                marker.bindPopup(`<b>${descriptiveName}</b>`).openPopup();
                markersRef.current.push(marker);
            } else if (stops.some(stop => stop.name === descriptiveName)) {
                setError("המיקום כבר נוסף לרשימה.");
            } else {
                setError("לא ניתן היה למצוא שם למיקום שנבחר.");
            }
        } catch (err) {
            setError("שגיאה בזיהוי המיקום. נסו שוב.");
            console.error(err);
        } finally {
            setIsGeocoding(false);
        }
    };
    
    const removeStop = (index: number) => {
        const newStops = stops.filter((_, i) => i !== index);
        setStops(newStops);
        
        // Remove marker from map
        const markerToRemove = markersRef.current[index];
        if (markerToRemove) {
            mapRef.current.removeLayer(markerToRemove);
            markersRef.current.splice(index, 1);
        }
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (stops.length >= 2) {
            onPlan(stops, days);
        }
    };
    
    return (
        <div className="w-full space-y-4">
            <div id="map"></div>

            {isGeocoding && <div className="flex items-center justify-center gap-2 text-slate-300"><Spinner /><span>מזהה מיקום...</span></div>}
            {error && <p className="text-sm text-red-400 text-center">{error}</p>}

            {stops.length > 0 && (
                 <div className="space-y-2">
                    <h3 className="font-semibold text-slate-200">היעדים שנבחרו:</h3>
                    {stops.map((stop, index) => (
                        <div key={index} className="flex items-center justify-between bg-slate-800 p-2 rounded-lg">
                            <span className="text-slate-300">{index + 1}. {stop.name}</span>
                            <button onClick={() => removeStop(index)} aria-label="Remove stop">
                                <TrashIcon className="w-5 h-5 text-slate-500 hover:text-red-400"/>
                            </button>
                        </div>
                    ))}
                </div>
            )}
           
            <form onSubmit={handleSubmit} className="space-y-4">
                 <div>
                     <label htmlFor="days-map" className="block text-md font-medium text-slate-300 mb-2">
                        מספר ימי הטיול
                    </label>
                    <input
                        id="days-map"
                        type="number"
                        value={days}
                        onChange={(e) => setDays(Math.max(1, parseInt(e.target.value, 10)))}
                        min="1"
                        className="w-full px-4 py-2 bg-slate-800 border border-slate-600 rounded-lg focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 transition-colors"
                        disabled={isLoading}
                    />
                </div>
                 <button 
                    type="submit"
                    className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-purple-600 hover:bg-purple-500 rounded-lg font-semibold transition-colors disabled:opacity-50"
                    disabled={isLoading || stops.length < 2}
                >
                    {isLoading ? <Spinner /> : <MapIcon className="w-5 h-5" />}
                    {isLoading ? 'יוצר מסלול...' : `תכנן טיול (${stops.length} יעדים)`}
                </button>
                {stops.length < 2 && <p className="text-xs text-slate-400 text-center">יש לבחור לפחות 2 יעדים על המפה.</p>}
            </form>
        </div>
    );
};