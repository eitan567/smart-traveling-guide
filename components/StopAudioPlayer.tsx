import React, { useEffect, useRef } from 'react';
import { createWavBlob, decode } from '../utils/audioUtils';

interface StopAudioPlayerProps {
  audioBase64: string;
}

export const StopAudioPlayer: React.FC<StopAudioPlayerProps> = ({ audioBase64 }) => {
  const audioRef = useRef<HTMLAudioElement>(null);

  useEffect(() => {
    if (audioBase64 && audioRef.current) {
      try {
        const pcmData = decode(audioBase64);
        const wavBlob = createWavBlob(pcmData, 24000, 1, 16);
        const audioUrl = URL.createObjectURL(wavBlob);
        audioRef.current.src = audioUrl;

        return () => {
          URL.revokeObjectURL(audioUrl);
        };
      } catch (error) {
        console.error("Failed to decode or play audio for stop:", error);
      }
    }
  }, [audioBase64]);

  if (!audioBase64) {
    return null;
  }

  return <audio ref={audioRef} controls className="w-full mt-3" />;
};
