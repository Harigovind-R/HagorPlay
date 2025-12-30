import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Play, Pause, FileVideo, Captions, Maximize, Minimize, Settings, Upload, Monitor, Smartphone } from 'lucide-react';
import { SubtitleParser } from './utils/subtitleUtils';
import { ControlBar } from './components/ControlBar';
import { SideBar } from './components/SideBar';
import { SubtitleOverlay } from './components/SubtitleOverlay';
import { VideoEngine } from './components/VideoEngine';
import { VideoState, SubtitleCue, AspectRatioMode } from './types';

const App: React.FC = () => {
  // State
  const [videoSrc, setVideoSrc] = useState<string | null>(null);
  const [videoName, setVideoName] = useState<string>('');
  const [subtitles, setSubtitles] = useState<SubtitleCue[]>([]);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(1); // 0 to 1
  const [aspectRatio, setAspectRatio] = useState<AspectRatioMode>('original');
  const [playbackRate, setPlaybackRate] = useState(1);
  const [orientation, setOrientation] = useState(0); // Renamed from rotation
  const [subtitlesEnabled, setSubtitlesEnabled] = useState(true);
  const [showUI, setShowUI] = useState(true);
  
  // Tooltip State
  const [tooltip, setTooltip] = useState({ text: '', x: 0, y: 0, visible: false, placement: 'top' });
  
  // Refs
  const videoRef = useRef<HTMLVideoElement>(null);
  const uiTimeoutRef = useRef<number | null>(null);
  const lastVolumeRef = useRef<number>(1);

  // Handlers
  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const url = URL.createObjectURL(file);
      setVideoSrc(url);
      setVideoName(file.name);
      setIsPlaying(true);
      // Reset subtitles on new video
      setSubtitles([]);
      setSubtitlesEnabled(true);
      setPlaybackRate(1);
      setOrientation(0);
    }
  };

  const handleSubtitleChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const text = await file.text();
      const parsed = SubtitleParser.parse(text, file.name.endsWith('.srt') ? 'srt' : 'vtt');
      setSubtitles(parsed);
      setSubtitlesEnabled(true);
    }
  };

  const togglePlay = useCallback(() => {
    if (videoRef.current) {
      if (videoRef.current.paused || videoRef.current.ended) {
        videoRef.current.play();
        setIsPlaying(true);
      } else {
        videoRef.current.pause();
        setIsPlaying(false);
      }
    }
  }, []);

  const handleTimeUpdate = () => {
    if (videoRef.current) {
      setCurrentTime(videoRef.current.currentTime);
    }
  };

  const handleDurationChange = () => {
    if (videoRef.current) {
      setDuration(videoRef.current.duration);
    }
  };

  const handleSeek = useCallback((time: number) => {
    if (videoRef.current) {
      videoRef.current.currentTime = time;
      setCurrentTime(time);
    }
  }, []);

  const handlePrevious = useCallback(() => {
    if (videoRef.current) handleSeek(0);
  }, [handleSeek]);

  const handleNext = useCallback(() => {
    if (videoRef.current && videoRef.current.duration) handleSeek(videoRef.current.duration);
  }, [handleSeek]);

  const handleVolumeChange = useCallback((newVolume: number) => {
    const clamped = Math.max(0, Math.min(1, newVolume));
    setVolume(clamped);
    if (videoRef.current) {
      videoRef.current.volume = clamped;
    }
  }, []);

  const toggleMute = useCallback(() => {
    setVolume((prevVolume) => {
      if (prevVolume > 0) {
        lastVolumeRef.current = prevVolume;
        if (videoRef.current) videoRef.current.volume = 0;
        return 0;
      } else {
        const restored = lastVolumeRef.current || 1;
        if (videoRef.current) videoRef.current.volume = restored;
        return restored;
      }
    });
  }, []);

  const handleOrientationToggle = useCallback(() => {
    setOrientation(prev => (prev + 90) % 360);
  }, []);

  // Hide UI after inactivity
  const handleMouseMove = (e: React.MouseEvent) => {
    setShowUI(true);
    if (uiTimeoutRef.current) {
      window.clearTimeout(uiTimeoutRef.current);
    }
    uiTimeoutRef.current = window.setTimeout(() => {
      if (isPlaying) {
        setShowUI(false);
      }
    }, 3000);

    // Tooltip Logic
    const target = (e.target as HTMLElement).closest('[data-tooltip]');
    if (target) {
      const text = target.getAttribute('data-tooltip') || '';
      const rect = target.getBoundingClientRect();
      
      // Determine position (stationary near the element)
      let x = rect.left + rect.width / 2;
      let y = rect.top;
      let placement = 'top';

      // If on the right edge (Sidebar), show to the left
      if (rect.left > window.innerWidth - 150) {
        x = rect.left;
        y = rect.top + rect.height / 2;
        placement = 'left';
      }

      setTooltip({
        text,
        x,
        y,
        visible: true,
        placement
      });
    } else {
      setTooltip(prev => ({ ...prev, visible: false }));
    }
  };

  // Auto-reset orientation on device orientation change
  useEffect(() => {
    const handleOrientationChange = () => {
      setOrientation(0);
    };

    // Use matchMedia to detect orientation changes reliably across modern browsers
    const mediaQuery = window.matchMedia('(orientation: portrait)');
    mediaQuery.addEventListener('change', handleOrientationChange);

    return () => {
      mediaQuery.removeEventListener('change', handleOrientationChange);
    };
  }, []);

  // Sync native subtitles with application state
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const syncSubtitles = () => {
      const tracks = video.textTracks;
      if (!tracks || tracks.length === 0) return;

      const hasCustomSubtitles = subtitles.length > 0;

      // Iterate through native tracks
      for (let i = 0; i < tracks.length; i++) {
        const track = tracks[i];
        // Check for subtitle/caption tracks
        if (track.kind === 'subtitles' || track.kind === 'captions') {
          // If custom subtitles are loaded, hide native ones to prevent duplicates/clutter
          if (hasCustomSubtitles) {
            track.mode = 'hidden';
          } else {
            // Otherwise obey the global enabled toggle
            // Note: Setting to 'showing' renders them using browser's default style
            track.mode = subtitlesEnabled ? 'showing' : 'hidden';
          }
        }
      }
    };

    // Run sync
    syncSubtitles();
    
    // Duration is used as a proxy for "video metadata loaded/video changed"
  }, [subtitlesEnabled, subtitles, duration, videoSrc]);

  // Keyboard Shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Don't trigger if user is in an input field
      if (document.activeElement?.tagName === 'INPUT') return;
      if (e.ctrlKey || e.metaKey || e.altKey) return;

      switch (e.key.toLowerCase()) {
        case ' ':
        case 'k':
          e.preventDefault();
          togglePlay();
          break;
        case 'arrowleft':
        case 'j':
          e.preventDefault();
          if (videoRef.current) handleSeek(videoRef.current.currentTime - 10);
          break;
        case 'arrowright':
        case 'l':
          e.preventDefault();
          if (videoRef.current) handleSeek(videoRef.current.currentTime + 10);
          break;
        case 'arrowup':
          e.preventDefault();
          handleVolumeChange(volume + 0.1);
          break;
        case 'arrowdown':
          e.preventDefault();
          handleVolumeChange(volume - 0.1);
          break;
        case 'm':
          toggleMute();
          break;
        case 'c':
          setSubtitlesEnabled(prev => !prev);
          break;
        case 'r':
          handleOrientationToggle();
          break;
        case 'n': // Next
          handleNext();
          break;
        case 'p': // Previous
          handlePrevious();
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [togglePlay, handleSeek, handleVolumeChange, toggleMute, volume, handleOrientationToggle, handleNext, handlePrevious]);

  useEffect(() => {
    return () => {
      if (uiTimeoutRef.current) {
        window.clearTimeout(uiTimeoutRef.current);
      }
      if (videoSrc) {
        URL.revokeObjectURL(videoSrc);
      }
    };
  }, []);

  return (
    <div 
      className="relative w-full h-screen bg-slate-950 overflow-hidden text-cyan-50 font-sans selection:bg-cyan-500 selection:text-white"
      onMouseMove={handleMouseMove}
      onMouseLeave={() => {
        if (isPlaying) setShowUI(false);
        setTooltip(prev => ({ ...prev, visible: false }));
      }}
    >
      {/* Tooltip */}
      {tooltip.visible && (
        <div 
          className="fixed z-50 pointer-events-none px-2 py-1 bg-slate-900/90 text-cyan-400 text-xs font-mono font-medium border border-cyan-500/30 rounded shadow-[0_0_10px_rgba(6,182,212,0.3)] whitespace-nowrap transition-transform duration-75"
          style={{ 
            left: tooltip.x, 
            top: tooltip.y,
            transform: tooltip.placement === 'left' ? 'translate(-100%, -50%)' : 'translate(-50%, -100%)',
            marginLeft: tooltip.placement === 'left' ? '-10px' : '0',
            marginTop: tooltip.placement === 'top' ? '-10px' : '0'
          }}
        >
          {tooltip.text}
        </div>
      )}

      {/* Header / Top Bar */}
      <div className={`absolute top-0 left-0 right-0 z-40 p-4 transition-transform duration-300 ${showUI ? 'translate-y-0' : '-translate-y-full'} bg-gradient-to-b from-slate-950/90 to-transparent`}>
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-cyan-500 rounded-lg flex items-center justify-center shadow-[0_0_15px_rgba(6,182,212,0.5)]">
            <Play className="w-5 h-5 text-slate-950 fill-current" />
          </div>
          <h1 className="text-xl font-bold tracking-tight bg-gradient-to-r from-cyan-300 to-cyan-600 bg-clip-text text-transparent">
            HagorPlay
          </h1>
          {videoName && (
            <span className="ml-4 text-sm text-cyan-200/60 truncate max-w-md border-l border-cyan-800 pl-4">
              {videoName}
            </span>
          )}
        </div>
      </div>

      {/* Main Content */}
      <div className="w-full h-full flex relative">
        {/* Video Area */}
        <div className="flex-1 relative flex items-center justify-center bg-black">
          {!videoSrc ? (
            <div className="text-center p-10 border-2 border-dashed border-cyan-900 rounded-2xl bg-slate-900/50 backdrop-blur-sm">
              <FileVideo className="w-20 h-20 mx-auto text-cyan-700 mb-6" />
              <h2 className="text-3xl font-light text-cyan-100 mb-2">No Video Selected</h2>
              <p className="text-cyan-400/50 mb-8 max-w-md mx-auto">
                Select a local video file to begin playback. Supports MP4, WebM, and browser-supported MKV/HEVC.
              </p>
              
              <label className="inline-flex items-center gap-2 px-8 py-4 bg-cyan-600 hover:bg-cyan-500 text-white font-semibold rounded-full cursor-pointer transition-all hover:scale-105 hover:shadow-[0_0_25px_rgba(6,182,212,0.4)]">
                <Upload className="w-5 h-5" />
                <span>Open Video File</span>
                <input 
                  type="file" 
                  accept="video/*,.mkv" 
                  onChange={handleFileChange} 
                  className="hidden" 
                />
              </label>
            </div>
          ) : (
            <>
              <VideoEngine
                ref={videoRef}
                src={videoSrc}
                aspectRatio={aspectRatio}
                playbackRate={playbackRate}
                orientation={orientation}
                onTimeUpdate={handleTimeUpdate}
                onLoadedMetadata={handleDurationChange}
                onEnded={() => setIsPlaying(false)}
                className="w-full h-full"
              />
              <SubtitleOverlay 
                subtitles={subtitles} 
                currentTime={currentTime}
                enabled={subtitlesEnabled}
              />
            </>
          )}
        </div>

        {/* Sidebar */}
        <SideBar
          visible={showUI}
          volume={volume}
          aspectRatio={aspectRatio}
          playbackRate={playbackRate}
          hasVideo={!!videoSrc}
          onVolumeChange={handleVolumeChange}
          onAspectRatioChange={setAspectRatio}
          onPlaybackRateChange={setPlaybackRate}
          onOrientationToggle={handleOrientationToggle}
        />
        <input
          id="subtitle-upload"
          type="file"
          accept=".srt,.vtt"
          onChange={handleSubtitleChange}
          className="hidden"
        />
      </div>

      {/* Bottom Control Bar */}
      <ControlBar
        visible={showUI}
        isPlaying={isPlaying}
        currentTime={currentTime}
        duration={duration}
        onPlayPause={togglePlay}
        onSeek={handleSeek}
        onNext={handleNext}
        onPrevious={handlePrevious}
        onLoadSubtitle={() => document.getElementById('subtitle-upload')?.click()}
        disabled={!videoSrc}
      />
    </div>
  );
};

export default App;