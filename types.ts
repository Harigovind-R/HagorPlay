export interface SubtitleCue {
  id: number;
  start: number; // in seconds
  end: number;   // in seconds
  text: string;
}

export type AspectRatioMode = 'original' | '16:9' | '4:3' | '21:9' | 'fill' | 'cover';

export interface VideoState {
  playing: boolean;
  volume: number;
  muted: boolean;
  currentTime: number;
  duration: number;
  buffered: number;
}
