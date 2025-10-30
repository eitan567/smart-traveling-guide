import React, { useEffect, useRef, useState } from 'react';
import type { Landmark } from '../types';
import { createWavBlob, decode } from '../utils/audioUtils';
import { DownloadIcon } from './icons/DownloadIcon';
import { ArrowRightIcon } from './icons/ArrowRightIcon';
import { MapPinIcon } from './icons/MapPinIcon';
import { LocationMap } from './LocationMap';

interface LandmarkResultProps {
  landmark: Landmark | null;
  audioBase64: string | null;
  onReset: () => void;
  onSave: () => void;
}

export const LandmarkResult: React.FC<LandmarkResultProps> = ({
  landmark,
  audioBase64,
  onReset,
  onSave,
}) => {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [isSaved, setIsSaved] = useState(false);
  const [showMap, setShowMap] = useState(false);

  useEffect(() => {
    if (audioBase64 && audioRef.current) {
      try {
        const pcmData = decode(audioBase64);
        // Using 16 bitsPerSample as it's common for WAV audio from TTS
        const wavBlob = createWavBlob(pcmData, 24000, 1, 16);
        const audioUrl = URL.createObjectURL(wavBlob);
        audioRef.current.src = audioUrl;
        return () => {
          URL.revokeObjectURL(audioUrl);
        };
      } catch (error) {
        console.error("Failed to decode or play audio:", error);
      }
    }
  }, [audioBase64]);
  
  const handleSave = () => {
    onSave();
    setIsSaved(true);
  };

  const downloadAudio = () => {
    if (audioBase64 && landmark) {
      try {
        const pcmData = decode(audioBase64);
        const wavBlob = createWavBlob(pcmData, 24000, 1, 16);
        const url = URL.createObjectURL(wavBlob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${landmark.name.replace(/\s+/g, '_') || 'audio'}.wav`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
      } catch (error) {
        console.error("Failed to create audio download:", error);
      }
    }
  };

  if (!landmark) {
    return null;
  }

  return (
    <div className="space-y-6 animate-fade-in">
        <button onClick={onReset} className="flex items-center gap-2 text-cyan-400 hover:text-cyan-300 font-semibold">
            <ArrowRightIcon className="w-5 h-5" />
            חזור
        </button>
      <div>
        <h2 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-purple-400 to-cyan-400">{landmark.name}</h2>
        <p className="text-slate-300 mt-2">{landmark.description}</p>
      </div>

      <div className="p-4 bg-slate-900 rounded-lg border border-slate-800">
        <h3 className="text-xl font-semibold mb-2 text-slate-200">עובדות מעניינות</h3>
        <ul className="list-disc list-inside space-y-2">
          {landmark.facts.map((fact, index) => (
            <li key={index} className="text-slate-400">{fact}</li>
          ))}
        </ul>
      </div>

      {landmark.lat && landmark.lng && (
          <div className="p-4 bg-slate-900 rounded-lg border border-slate-800">
              <div className="flex justify-between items-center">
                  <h3 className="text-xl font-semibold text-slate-200">מיקום על המפה</h3>
                  <button
                      onClick={() => setShowMap(!showMap)}
                      className="flex items-center gap-2 text-sm text-purple-400 hover:text-purple-300 font-semibold py-1 px-2 rounded-md"
                  >
                      <MapPinIcon className="w-4 h-4" />
                      {showMap ? 'הסתר' : 'הצג'}
                  </button>
              </div>
              {showMap && (
                  <div className="mt-4 rounded-lg overflow-hidden border border-slate-700">
                      <LocationMap lat={landmark.lat} lng={landmark.lng} popupText={landmark.name} />
                  </div>
              )}
          </div>
      )}

      {audioBase64 && (
        <div className="p-4 bg-slate-900 rounded-lg border border-slate-800">
            <h3 className="text-xl font-semibold mb-3 text-slate-200">מדריך שמע</h3>
            <div className="flex flex-col sm:flex-row items-center gap-4">
                <audio ref={audioRef} controls className="w-full" />
                <button onClick={downloadAudio} className="p-2.5 bg-slate-700 hover:bg-slate-600 rounded-full transition-colors" aria-label="הורד שמע">
                    <DownloadIcon className="w-5 h-5"/>
                </button>
            </div>
        </div>
      )}

      <div className="pt-4">
        <button
          onClick={handleSave}
          disabled={isSaved}
          className="w-full text-center px-4 py-3 bg-cyan-500 hover:bg-cyan-400 rounded-lg font-semibold transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isSaved ? 'נשמר' : 'שמור מקום'}
        </button>
      </div>
    </div>
  );
};