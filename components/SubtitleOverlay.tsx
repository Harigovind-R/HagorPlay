import React, { useMemo } from 'react';
import { SubtitleCue } from '../types';

interface SubtitleOverlayProps {
  subtitles: SubtitleCue[];
  currentTime: number;
  enabled?: boolean;
}

export const SubtitleOverlay: React.FC<SubtitleOverlayProps> = ({ subtitles, currentTime, enabled = true }) => {
  const activeCue = useMemo(() => {
    if (!enabled) return null;
    return subtitles.find(cue => currentTime >= cue.start && currentTime <= cue.end);
  }, [subtitles, currentTime, enabled]);

  if (!activeCue) return null;

  return (
    <div className="absolute bottom-16 left-0 right-0 flex justify-center pointer-events-none z-20 px-4">
      <div className="bg-black/60 backdrop-blur-sm px-6 py-2 rounded-lg max-w-[80%] text-center">
        <p className="text-cyan-50 text-xl md:text-2xl font-medium tracking-wide drop-shadow-[0_2px_2px_rgba(0,0,0,0.8)] whitespace-pre-line leading-relaxed">
          {activeCue.text}
        </p>
      </div>
    </div>
  );
};