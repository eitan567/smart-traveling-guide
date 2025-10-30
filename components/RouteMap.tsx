import React, { useEffect, useRef } from 'react';

// @ts-ignore - Leaflet is loaded from CDN
const L = window.L;

interface Stop {
    name: string;
    lat: number;
    lng: number;
}

interface RouteMapProps {
    stops: Stop[];
}

export const RouteMap: React.FC<RouteMapProps> = ({ stops }) => {
    const mapContainerRef = useRef<HTMLDivElement>(null);
    const mapRef = useRef<any>(null);

    useEffect(() => {
        if (mapContainerRef.current && !mapRef.current && stops.length > 0) {
            const map = L.map(mapContainerRef.current);
            L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
                attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            }).addTo(map);

            // FIX: Removed explicit Leaflet type to resolve "Cannot find namespace 'L'" error.
            // The type is correctly inferred from the map function.
            const latLngs = stops.map(stop => [stop.lat, stop.lng]);

            stops.forEach((stop, index) => {
                L.marker([stop.lat, stop.lng])
                    .addTo(map)
                    .bindPopup(`<b>${index + 1}. ${stop.name}</b>`);
            });

            const polyline = L.polyline(latLngs, { color: '#3388ff' }).addTo(map);

            map.fitBounds(polyline.getBounds().pad(0.1));

            mapRef.current = map;

            setTimeout(() => {
                map.invalidateSize();
            }, 100);
        }
    }, [stops]);

    if (stops.length < 2) {
        return <p className="p-4 text-center text-slate-400">צריך לפחות 2 תחנות כדי להציג מסלול.</p>;
    }

    return <div ref={mapContainerRef} className="leaflet-container" style={{ height: '400px' }}></div>;
};
