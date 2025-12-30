import React, { useState } from 'react';
import { Play, Pause, SkipBack, SkipForward, Rewind, FastForward, Captions } from 'lucide-react';

interface ControlBarProps {
  visible: boolean;
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  disabled: boolean;
  onPlayPause: () => void;
  onSeek: (time: number) => void;
  onNext: () => void;
  onPrevious: () => void;
  onLoadSubtitle: () => void;
}

export const ControlBar: React.FC<ControlBarProps> = ({
  visible,
  isPlaying,
  currentTime,
  duration,
  disabled,
  onPlayPause,
  onSeek,
  onNext,
  onPrevious,
  onLoadSubtitle,
}) => {
  const [showRemaining, setShowRemaining] = useState(false);

  const formatTime = (time: number) => {
    if (isNaN(time)) return "00:00";
    const absoluteTime = Math.abs(time);
    const h = Math.floor(absoluteTime / 3600);
    const m = Math.floor((absoluteTime % 3600) / 60);
    const s = Math.floor(absoluteTime % 60);
    
    if (h > 0) {
      return `${h}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
    }
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const progressPercentage = duration > 0 ? (currentTime / duration) * 100 : 0;
  const focusRingClass = "focus:outline-none focus:ring-2 focus:ring-cyan-400 focus:ring-offset-2 focus:ring-offset-slate-950";

  const handleSeekKeyDown = (e: React.KeyboardEvent) => {
    if (disabled) return;
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      onSeek(Math.min(duration, currentTime + 5));
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      onSeek(Math.max(0, currentTime - 5));
    }
  };

  return (
    <div 
      className={`absolute bottom-0 left-0 right-0 z-40 bg-gradient-to-t from-slate-950 via-slate-950/90 to-transparent pt-12 pb-6 px-6 transition-all duration-300 ${visible ? 'translate-y-0 opacity-100' : 'translate-y-full opacity-0 pointer-events-none'}`}
    >
      <div className={`w-full max-w-6xl mx-auto flex flex-col gap-2 ${disabled ? 'opacity-50 pointer-events-none' : ''}`}>
        
        {/* Seek Bar */}
        <div 
          className={`group relative h-2 w-full cursor-pointer flex items-center outline-none rounded-full ${focusRingClass}`}
          role="slider"
          tabIndex={disabled ? -1 : 0}
          aria-label="Seek Video"
          aria-valuemin={0}
          aria-valuemax={duration}
          aria-valuenow={currentTime}
          aria-valuetext={formatTime(currentTime)}
          data-tooltip={formatTime(currentTime)}
          onKeyDown={handleSeekKeyDown}
          onClick={(e) => {
             const rect = e.currentTarget.getBoundingClientRect();
             const x = e.clientX - rect.left;
             const newTime = (x / rect.width) * duration;
             onSeek(newTime);
           }}
        >
          {/* Background Track */}
          <div className="absolute top-1/2 -translate-y-1/2 w-full h-1 bg-cyan-900/30 rounded-full overflow-hidden">
             {/* Buffer/Progress Track */}
            <div 
              className="h-full bg-cyan-500 shadow-[0_0_10px_#06b6d4]" 
              style={{ width: `${progressPercentage}%` }}
            />
          </div>
          
          {/* Thumb */}
          <div 
            className="absolute h-4 w-4 bg-cyan-400 rounded-full shadow-[0_0_15px_rgba(34,211,238,0.8)] scale-0 group-hover:scale-100 group-focus:scale-100 transition-transform top-1/2 -translate-y-1/2 -ml-2 border-2 border-white"
            style={{ left: `${progressPercentage}%` }}
          />
        </div>

        {/* Controls Row */}
        <div className="flex items-center justify-between mt-2">
          <div className="flex items-center gap-6">
            
            {/* Playback Controls Group */}
            <div className="flex items-center gap-3">
              
              {/* Previous Track */}
              <button 
                  type="button"
                  onClick={onPrevious}
                  className={`p-2 text-cyan-500/60 hover:text-cyan-400 hover:bg-cyan-950/50 rounded-lg transition-colors ${focusRingClass}`}
                  aria-label="Previous Video"
                  data-tooltip="Previous"
                >
                    <SkipBack className="w-5 h-5" aria-hidden="true" />
                </button>

              {/* Rewind */}
              <button 
                  type="button"
                  onClick={() => onSeek(currentTime - 10)}
                  className={`p-2 text-cyan-500/60 hover:text-cyan-400 hover:bg-cyan-950/50 rounded-lg transition-colors ${focusRingClass}`}
                  aria-label="Rewind 10 seconds"
                  data-tooltip="-10s"
                >
                    <Rewind className="w-6 h-6" aria-hidden="true" />
                </button>

              {/* Play/Pause */}
              <button 
                type="button"
                onClick={onPlayPause}
                aria-label={isPlaying ? "Pause" : "Play"}
                data-tooltip={isPlaying ? "Pause" : "Play"}
                className={`w-12 h-12 flex items-center justify-center rounded-full bg-cyan-500/10 hover:bg-cyan-500 text-cyan-400 hover:text-white border border-cyan-500/20 hover:border-cyan-500 transition-all hover:shadow-[0_0_20px_rgba(6,182,212,0.5)] ${focusRingClass}`}
              >
                {isPlaying ? <Pause className="fill-current w-5 h-5" aria-hidden="true" /> : <Play className="fill-current w-5 h-5 ml-0.5" aria-hidden="true" />}
              </button>

              {/* Fast Forward */}
              <button 
                type="button"
                onClick={() => onSeek(currentTime + 10)}
                className={`p-2 text-cyan-500/60 hover:text-cyan-400 hover:bg-cyan-950/50 rounded-lg transition-colors ${focusRingClass}`}
                aria-label="Fast forward 10 seconds"
                data-tooltip="+10s"
              >
                  <FastForward className="w-6 h-6" aria-hidden="true" />
              </button>

              {/* Next Track */}
              <button 
                  type="button"
                  onClick={onNext}
                  className={`p-2 text-cyan-500/60 hover:text-cyan-400 hover:bg-cyan-950/50 rounded-lg transition-colors ${focusRingClass}`}
                  aria-label="Next Video"
                  data-tooltip="Next"
                >
                    <SkipForward className="w-5 h-5" aria-hidden="true" />
                </button>
            </div>

            <div className="w-[1px] h-6 bg-cyan-900/40" role="presentation"></div>

            <button 
              type="button"
              onClick={onLoadSubtitle}
              className={`p-2 text-cyan-500/60 hover:text-cyan-400 hover:bg-cyan-950/50 rounded-lg transition-colors ${focusRingClass}`}
              title="Load Subtitles"
              aria-label="Load Subtitles from file"
              data-tooltip="Upload Subtitles"
            >
                <Captions className="w-5 h-5" aria-hidden="true" />
            </button>

            <span className="text-sm font-medium font-mono text-cyan-200/70 ml-2 flex items-center">
              <span className="text-cyan-50" aria-label={`Current time ${formatTime(currentTime)}`}>{formatTime(currentTime)}</span>
              <span className="mx-1 text-cyan-700" aria-hidden="true">/</span>
              <button 
                type="button"
                className={`cursor-pointer hover:text-cyan-400 transition-colors select-none min-w-[50px] text-left rounded px-1 ${focusRingClass}`}
                onClick={() => setShowRemaining(!showRemaining)}
                aria-label={showRemaining ? "Switch to total duration" : "Switch to remaining time"}
                data-tooltip={showRemaining ? "Show Total" : "Show Remaining"}
              >
                {showRemaining ? `-${formatTime(duration - currentTime)}` : formatTime(duration)}
              </button>
            </span>
          </div>

          <div className="text-xs text-cyan-800 font-mono tracking-wider hidden md:block" aria-hidden="true">
            HAGOR PLAY 
          </div>
        </div>
      </div>
    </div>
  );
};