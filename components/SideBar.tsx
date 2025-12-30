import React from 'react';
import { Volume2, Volume1, VolumeX, Monitor, Maximize, BoxSelect, Gauge, Smartphone, Scan } from 'lucide-react';
import { AspectRatioMode } from '../types';

interface SideBarProps {
  visible: boolean;
  volume: number;
  aspectRatio: AspectRatioMode;
  playbackRate: number;
  hasVideo: boolean;
  onVolumeChange: (vol: number) => void;
  onAspectRatioChange: (mode: AspectRatioMode) => void;
  onPlaybackRateChange: (rate: number) => void;
  onOrientationToggle?: () => void;
}

export const SideBar: React.FC<SideBarProps> = ({
  visible,
  volume,
  aspectRatio,
  playbackRate,
  hasVideo,
  onVolumeChange,
  onAspectRatioChange,
  onPlaybackRateChange,
  onOrientationToggle
}) => {
  
  const ASPECT_RATIO_OPTIONS = [
    { id: 'original', label: 'Orig', icon: BoxSelect },
    { id: '16:9', label: '16:9', icon: Monitor },
    { id: '4:3', label: '4:3', icon: Scan },
    { id: '21:9', label: '21:9', icon: Maximize },
    { id: 'cover', label: 'Zoom', icon: Maximize },
  ];

  const PLAYBACK_RATES = [0.5, 1, 1.25, 1.5, 2];

  const currentRatio = ASPECT_RATIO_OPTIONS.find(opt => opt.id === aspectRatio) || ASPECT_RATIO_OPTIONS[0];

  const cycleAspectRatio = () => {
    const currentIndex = ASPECT_RATIO_OPTIONS.findIndex(opt => opt.id === aspectRatio);
    const nextIndex = (currentIndex + 1) % ASPECT_RATIO_OPTIONS.length;
    onAspectRatioChange(ASPECT_RATIO_OPTIONS[nextIndex].id as AspectRatioMode);
  };

  const cyclePlaybackRate = () => {
    let currentIndex = PLAYBACK_RATES.indexOf(playbackRate);
    if (currentIndex === -1) currentIndex = 1; // Default to 1x (index 1) if not found
    
    const nextIndex = (currentIndex + 1) % PLAYBACK_RATES.length;
    onPlaybackRateChange(PLAYBACK_RATES[nextIndex]);
  };

  const focusRingClass = "focus:outline-none focus:ring-2 focus:ring-cyan-400 focus:ring-offset-2 focus:ring-offset-slate-950";

  return (
    <div 
      className={`absolute right-0 top-0 bottom-24 z-30 w-16 md:w-20 bg-slate-950/80 backdrop-blur-md border-l border-cyan-900/30 flex flex-col items-center py-8 overflow-y-auto no-scrollbar transition-transform duration-300 rounded-bl-xl ${visible ? 'translate-x-0' : 'translate-x-full'}`}
    >
      {/* Volume Slider Container - Stays at Top */}
      <div 
        className="flex flex-col items-center gap-4 h-48 shrink-0 group"
        data-tooltip={`Volume: ${Math.round(volume * 100)}%`}
      >
        <Volume2 className={`w-6 h-6 ${volume > 0.5 ? 'text-cyan-400' : 'text-cyan-800'}`} aria-hidden="true" />
        <div className={`relative flex-1 w-2 bg-slate-800 rounded-full overflow-hidden group-hover:w-4 transition-all focus-within:w-4 focus-within:ring-2 focus-within:ring-cyan-400 focus-within:ring-offset-2 focus-within:ring-offset-slate-950`}>
          <label htmlFor="volume-slider" className="sr-only">Volume Control</label>
          <input 
            id="volume-slider"
            type="range"
            min="0"
            max="1"
            step="0.01"
            value={volume}
            onChange={(e) => onVolumeChange(parseFloat(e.target.value))}
            className="absolute inset-0 w-full h-full opacity-0 cursor-ns-resize z-10"
            style={{ writingMode: 'vertical-lr', direction: 'rtl' }}
            aria-label="Volume"
            aria-valuemin={0}
            aria-valuemax={1}
            aria-valuenow={volume}
          />
          {/* Visual Bar */}
          <div 
            className="absolute bottom-0 w-full bg-cyan-500 shadow-[0_0_15px_#06b6d4] transition-all"
            style={{ height: `${volume * 100}%` }}
          />
        </div>
        {volume === 0 ? <VolumeX className="w-5 h-5 text-red-400" aria-hidden="true" /> : <Volume1 className="w-5 h-5 text-cyan-800" aria-hidden="true" />}
      </div>

      {/* Spacer to push everything else down */}
      <div className="flex-1 w-full min-h-[2rem]"></div>

      {/* Bottom Controls Wrapper */}
      <div className="flex flex-col items-center gap-6 w-full shrink-0">
        
        <div className="w-8 h-[1px] bg-cyan-900/50" role="presentation"></div>

        {/* Speed Control (Single Button) */}
        <div className="flex flex-col gap-3 w-full px-2 items-center">
            <button
               type="button"
               onClick={cyclePlaybackRate}
               className={`flex flex-col items-center p-2 rounded-lg transition-all text-cyan-400 bg-cyan-900/20 shadow-[0_0_10px_rgba(6,182,212,0.1)] hover:bg-cyan-500/20 hover:shadow-[0_0_15px_rgba(6,182,212,0.3)] ${focusRingClass}`}
               data-tooltip={`Speed: ${playbackRate}x`}
               aria-label={`Current playback speed: ${playbackRate}x. Click to cycle speed.`}
            >
               <Gauge className="w-5 h-5" aria-hidden="true" />
               <span className="text-[9px] mt-1 font-mono font-bold uppercase">{playbackRate}x</span>
            </button>
        </div>

        <div className="w-8 h-[1px] bg-cyan-900/50" role="presentation"></div>

        {/* Orientation Toggle Button */}
        {onOrientationToggle && (
          <button
            type="button"
            onClick={onOrientationToggle}
            className={`flex flex-col items-center p-2 rounded-lg transition-all text-cyan-800 hover:text-cyan-400 hover:shadow-[0_0_10px_rgba(6,182,212,0.2)] ${focusRingClass}`}
            data-tooltip="Change Orientation"
            aria-label="Change video orientation"
          >
            <Smartphone className="w-5 h-5" aria-hidden="true" />
            <span className="text-[9px] mt-1 font-bold">Orient</span>
          </button>
        )}

        <div className="w-8 h-[1px] bg-cyan-900/50" role="presentation"></div>

        {/* Aspect Ratio Control (Single Button) */}
        <div className="flex flex-col gap-3 w-full px-2 items-center">
          <button
              type="button"
              onClick={cycleAspectRatio}
              className={`flex flex-col items-center p-2 rounded-lg transition-all text-cyan-400 bg-cyan-900/20 shadow-[0_0_10px_rgba(6,182,212,0.1)] hover:bg-cyan-500/20 hover:shadow-[0_0_15px_rgba(6,182,212,0.3)] ${focusRingClass}`}
              data-tooltip={`Aspect: ${currentRatio.label}`}
              aria-label={`Current aspect ratio: ${currentRatio.label}. Click to cycle aspect ratio.`}
          >
              <currentRatio.icon className="w-5 h-5" aria-hidden="true" />
              <span className="text-[9px] mt-1 font-mono font-bold uppercase">{currentRatio.label}</span>
          </button>
        </div>
      </div>

    </div>
  );
};