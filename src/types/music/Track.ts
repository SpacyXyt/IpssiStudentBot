export interface MusicTrack {
  encoded: string;
  identifier: string;
  title: string;
  author: string;
  uri: string | null;
  duration: number;
  artworkUrl: string | null;
  sourceName: string;
  isStream: boolean;
}
