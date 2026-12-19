import { LoadType } from 'shoukaku';
import type { MusicTrack } from '../../types/music/Track.js';
import { LavalinkService } from './LavalinkService.js';
import type { Track as LavalinkTrack } from 'shoukaku';

export class SearchService {
  private readonly defaultLimit = 10;
  private readonly maxLimit = 25;
  private readonly cacheTTL = 60_000;
  private readonly cache = new Map<string, { tracks: MusicTrack[]; expiresAt: number }>();

  constructor(private readonly lavalink: LavalinkService) {}

  /**
   * Search for tracks using a text query or URL.
   */
  async search(query: string, limit = this.defaultLimit): Promise<MusicTrack[]> {
    const input = query.trim();

    if (!input) {
      return [];
    }

    const safeLimit = Number.isFinite(limit)
      ? Math.min(Math.max(1, Math.trunc(limit)), this.maxLimit)
      : this.defaultLimit;
    const key = input.toLowerCase();
    const cached = this.cache.get(key);

    if (cached && cached.expiresAt > Date.now()) {
      return cached.tracks.slice(0, safeLimit);
    }

    const identifier = this.isUrl(input) ? input : `ytsearch:${input}`;
    const result = await this.lavalink.resolve(identifier);

    if (!result) {
      return [];
    }

    let tracks: LavalinkTrack[] = [];

    switch (result.loadType) {
      case LoadType.SEARCH:
        tracks = result.data;
        break;
      case LoadType.TRACK:
        tracks = [result.data];
        break;
      case LoadType.PLAYLIST:
        tracks = result.data.tracks;
        break;
      case LoadType.EMPTY:
      case LoadType.ERROR:
        return [];
    }

    const normalizedTracks = tracks.map((track) => this.normalizeTrack(track));

    this.cache.set(key, {
      tracks: normalizedTracks,
      expiresAt: Date.now() + this.cacheTTL,
    });

    return normalizedTracks.slice(0, safeLimit);
  }

  /**
   * Search and return only the first result.
   */
  async searchOne(query: string): Promise<MusicTrack | null> {
    const result = await this.search(query, 1);

    return result[0] ?? null;
  }

  /**
   * Convert a Lavalink track into our application track type.
   */
  private normalizeTrack(track: LavalinkTrack): MusicTrack {
    return {
      encoded: track.encoded,
      identifier: track.info.identifier,
      title: track.info.title,
      author: track.info.author,
      uri: track.info.uri ?? null,
      duration: track.info.length,
      artworkUrl: track.info.artworkUrl ?? null,
      sourceName: track.info.sourceName,
      isStream: track.info.isStream,
    };
  }

  /**
   * Check wether the input is a valid URL.
   */
  private isUrl(input: string): boolean {
    try {
      new URL(input);
      return true;
    } catch {
      return false;
    }
  }
}
