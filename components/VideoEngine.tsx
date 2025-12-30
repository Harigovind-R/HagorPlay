import React, { forwardRef, useEffect } from 'react';
import { AspectRatioMode } from '../types';

interface VideoEngineProps extends React.VideoHTMLAttributes<HTMLVideoElement> {
  aspectRatio: AspectRatioMode;
  playbackRate: number;
  orientation: number;
}

export const VideoEngine = forwardRef<HTMLVideoElement, VideoEngineProps>(
  ({ aspectRatio, playbackRate, orientation, style, className, ...props }, ref) => {
    
    // Sync playback rate when prop changes
    useEffect(() => {
      if (ref && 'current' in ref && ref.current) {
        ref.current.playbackRate = playbackRate;
      }
    }, [playbackRate, ref]);

    const getObjectFit = () => {
      switch (aspectRatio) {
        case 'fill': return 'fill';
        case 'cover': return 'cover';
        default: return 'contain';
      }
    };

    const getAspectRatioStyle = () => {
      switch (aspectRatio) {
        case '16:9': return { aspectRatio: '16/9' };
        case '4:3': return { aspectRatio: '4/3' };
        case '21:9': return { aspectRatio: '21/9' };
        default: return {};
      }
    };

    return (
      <div className={`relative flex items-center justify-center w-full h-full overflow-hidden ${className}`}>
        <video
          ref={ref}
          className="max-w-full max-h-full transition-all duration-300 ease-in-out"
          style={{
            objectFit: getObjectFit(),
            transform: `rotate(${orientation}deg)`,
            ...getAspectRatioStyle(),
            ...(aspectRatio === 'fill' ? { width: '100%', height: '100%' } : {})
          }}
          {...props}
        />
      </div>
    );
  }
);

VideoEngine.displayName = 'VideoEngine';