import React, { useState } from 'react';
import type { Itinerary, GroundingChunk } from '../types';
import { Spinner } from './Spinner';
import { ArrowRightIcon } from './icons/ArrowRightIcon';
import { StopAudioPlayer } from './StopAudioPlayer';
import { MapPinIcon } from './icons/MapPinIcon';
import { LocationMap } from './LocationMap';
import { RouteMap } from './RouteMap';
import { MapIcon } from './icons/MapIcon';

interface ItineraryResultProps {
  itinerary: Itinerary | null;
  sources: GroundingChunk[];
  isLoading: boolean;
  error: string | null;
  onReset: () => void;
  onSave: () => void;
}

export const ItineraryResult: React.FC<ItineraryResultProps> = ({
  itinerary,
  sources,
  isLoading,
  error,
  onReset,
  onSave,
}) => {
  const [activeMapIndex, setActiveMapIndex] = useState<number | null>(null);
  const [showRouteMap, setShowRouteMap] = useState(false);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center flex-col text-center p-8 h-full">
        <Spinner />
        <p className="mt-4 text-lg text-slate-300 font-medium">יוצר תוכנית טיול מותאמת אישית...</p>
        <p className="text-sm text-slate-400">זה עשוי לקחת מספר רגעים...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-6 text-center animate-fade-in">
        <div className="p-4 bg-red-900/50 border border-red-500 rounded-lg text-red-300">
          <p className="font-bold">אירעה שגיאה</p>
          <p className="text-sm">{error}</p>
        </div>
        <button
          onClick={onReset}
          className="w-full sm:w-auto px-6 py-2 bg-slate-700 hover:bg-slate-600 rounded-lg font-semibold transition-colors"
        >
          חזור
        </button>
      </div>
    );
  }

  if (!itinerary) {
    return null;
  }
  
  const validStopsForRoute = itinerary.stops.filter(stop => stop.lat != null && stop.lng != null);

  return (
    <div className="space-y-6 animate-fade-in">
        <button onClick={onReset} className="flex items-center gap-2 text-cyan-400 hover:text-cyan-300 font-semibold">
            <ArrowRightIcon className="w-5 h-5" />
            חזור
        </button>
      <div>
        <h2 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-purple-400 to-cyan-400">{itinerary.title}</h2>
        <p className="text-slate-300 mt-2">{itinerary.summary}</p>
      </div>
      
      {validStopsForRoute.length > 1 && (
        <div className="p-4 bg-slate-900 rounded-lg border border-slate-800">
          <div className="flex justify-between items-center">
            <h3 className="text-xl font-semibold text-slate-200">מסלול מלא על המפה</h3>
            <button
              onClick={() => setShowRouteMap(!showRouteMap)}
              className="flex items-center gap-2 text-sm text-purple-400 hover:text-purple-300 font-semibold py-1 px-2 rounded-md"
            >
              <MapIcon className="w-4 h-4" />
              {showRouteMap ? 'הסתר מפה' : 'הצג מפה'}
            </button>
          </div>
          {showRouteMap && (
            <div className="mt-4 rounded-lg overflow-hidden border border-slate-700">
              <RouteMap stops={validStopsForRoute as { name: string; lat: number; lng: number }[]} />
            </div>
          )}
        </div>
      )}

      <div className="space-y-4">
        {itinerary.stops.map((stop, index) => (
          <div key={index} className="p-4 bg-slate-900 rounded-lg flex gap-4 border border-slate-800">
            <div className="flex-shrink-0 w-8 h-8 bg-purple-500 rounded-full flex items-center justify-center font-bold text-lg">
              {index + 1}
            </div>
            <div className="flex-1">
              <h3 className="text-xl font-semibold text-slate-100">{stop.name}</h3>
              <p className="text-slate-400 mt-1">{stop.description}</p>
              {stop.audioData && <StopAudioPlayer audioBase64={stop.audioData} />}
              {stop.lat && stop.lng && (
                  <div className="mt-3">
                      <button
                          onClick={() => setActiveMapIndex(activeMapIndex === index ? null : index)}
                          className="flex items-center gap-2 text-sm text-purple-400 hover:text-purple-300 font-semibold"
                      >
                          <MapPinIcon className="w-4 h-4" />
                          {activeMapIndex === index ? 'הסתר מפה' : 'הצג על המפה'}
                      </button>
                      {activeMapIndex === index && (
                          <div className="mt-2 rounded-lg overflow-hidden border border-slate-700">
                              <LocationMap lat={stop.lat} lng={stop.lng} popupText={stop.name} />
                          </div>
                      )}
                  </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {sources.length > 0 && (
        <div className="p-4 bg-slate-900 rounded-lg border border-slate-800">
          <h3 className="text-xl font-semibold mb-2 text-slate-200">מקורות</h3>
          <ul className="list-disc list-inside space-y-1">
            {sources.map((source, index) => (
              <li key={index} className="text-slate-400">
                <a href={source.web.uri} target="_blank" rel="noopener noreferrer" className="text-cyan-400 hover:underline hover:text-cyan-300 transition-colors">
                  {source.web.title}
                </a>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="pt-4">
        <button
          onClick={onSave}
          className="w-full text-center px-4 py-3 bg-cyan-500 hover:bg-cyan-400 rounded-lg font-semibold transition-colors"
        >
          שמור טיול
        </button>
      </div>
    </div>
  );
};