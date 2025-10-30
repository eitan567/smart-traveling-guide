import React, { useEffect, useRef } from 'react';

// @ts-ignore - Leaflet is loaded from CDN
const L = window.L;

interface LocationMapProps {
    lat: number;
    lng: number;
    popupText: string;
}

export const LocationMap: React.FC<LocationMapProps> = ({ lat, lng, popupText }) => {
    const mapContainerRef = useRef<HTMLDivElement>(null);
    const mapRef = useRef<any>(null);

    useEffect(() => {
        if (mapContainerRef.current && !mapRef.current) {
            const map = L.map(mapContainerRef.current).setView([lat, lng], 15);
            L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
                attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            }).addTo(map);
            const marker = L.marker([lat, lng]).addTo(map);
            marker.bindPopup(`<b>${popupText}</b>`).openPopup();
            mapRef.current = map;

             // Invalidate map size after a short delay to ensure it renders correctly
            setTimeout(() => {
                map.invalidateSize();
            }, 100);
        }
    }, [lat, lng, popupText]);

    return <div ref={mapContainerRef} className="leaflet-container" style={{ height: '250px' }}></div>;
};