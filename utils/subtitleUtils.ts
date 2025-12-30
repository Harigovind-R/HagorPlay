import { SubtitleCue } from '../types';

export class SubtitleParser {
  // Helper to convert timestamp string to seconds
  // Supports HH:MM:SS,ms (SRT) and HH:MM:SS.ms (VTT)
  private static parseTimestamp(timestamp: string): number {
    if (!timestamp) return 0;
    
    // Normalize separator
    const normalized = timestamp.replace(',', '.');
    const parts = normalized.split(':');
    
    let hours = 0, minutes = 0, seconds = 0;
    
    if (parts.length === 3) {
      hours = parseFloat(parts[0]);
      minutes = parseFloat(parts[1]);
      seconds = parseFloat(parts[2]);
    } else if (parts.length === 2) {
      minutes = parseFloat(parts[0]);
      seconds = parseFloat(parts[1]);
    }
    
    return hours * 3600 + minutes * 60 + seconds;
  }

  public static parse(content: string, format: 'srt' | 'vtt'): SubtitleCue[] {
    const cues: SubtitleCue[] = [];
    // Normalize line endings
    const normalizedContent = content.replace(/\r\n/g, '\n').replace(/\r/g, '\n');
    const blocks = normalizedContent.split('\n\n');

    let idCounter = 1;

    blocks.forEach(block => {
      const lines = block.split('\n').filter(l => l.trim() !== '');
      if (lines.length < 2) return;

      // SRT often starts with an index number, VTT might start with WEBVTT header or note
      let timeLineIndex = 0;
      
      // Heuristic: Find the line with "-->"
      const arrowIndex = lines.findIndex(l => l.includes('-->'));
      
      if (arrowIndex === -1) return; // Not a valid cue block

      const timeLine = lines[arrowIndex];
      const times = timeLine.split('-->').map(t => t.trim());
      
      if (times.length !== 2) return;

      const start = this.parseTimestamp(times[0]);
      const end = this.parseTimestamp(times[1]);
      
      // Join the rest of the lines as text
      const text = lines.slice(arrowIndex + 1).join('\n');

      // Basic cleanup of HTML tags often found in SRT
      const cleanText = text.replace(/<[^>]*>/g, '');

      if (text) {
        cues.push({
          id: idCounter++,
          start,
          end,
          text: cleanText
        });
      }
    });

    return cues;
  }
}
