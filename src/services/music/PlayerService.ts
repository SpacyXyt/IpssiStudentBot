import type { Player } from 'shoukaku';
import type { MusicTrack } from '../../types/music/Track.js';
import type { Client } from 'discord.js';
import client from '../../client.js';
import logger from '../../utils/logger.js';

export class MusicPlayer {
  private readonly guildId: string;
  private readonly player: Player;
  private readonly client: Client;
  private currentTrack: MusicTrack | null;
  private queue: MusicTrack[];
  private volume: number;
  private ignoreNextEnd = false;
  private loopMode: 'off' | 'track' | 'queue' = 'off';

  constructor(guildId: string, player: Player) {
    this.guildId = guildId;
    this.player = player;
    this.client = client;
    this.currentTrack = null;
    this.queue = [];
    this.volume = 100;

    this.player.on('end', () => {
      if (this.ignoreNextEnd) {
        this.ignoreNextEnd = false;
        return;
      }

      const finished = this.currentTrack;
      this.currentTrack = null;

      if (this.loopMode === 'track' && finished) {
        this.play(finished).catch(logger.error);
        return;
      }

      if (this.loopMode === 'queue' && finished) {
        this.queue.push(finished);
      }

      const next = this.queue.shift();
      if (next) {
        this.play(next).catch(logger.error);
      }
    });
  }

  async addToQueue(metadata: MusicTrack): Promise<void> {
    if (this.currentTrack) {
      this.queue.push(metadata);
      return;
    }

    await this.play(metadata);
  }

  async play(metadata: MusicTrack): Promise<void> {
    await this.player.playTrack({ track: { encoded: metadata.encoded } });
    this.currentTrack = metadata;
    await this.setVolume(this.volume);
  }

  async stop(): Promise<MusicTrack | null> {
    const stoppedTrack = this.currentTrack;
    this.queue = [];
    if (stoppedTrack) {
      this.ignoreNextEnd = true;
      try {
        await this.player.stopTrack();
      } catch (error) {
        this.ignoreNextEnd = false;
        throw error;
      }
    }
    this.currentTrack = null;
    return stoppedTrack;
  }

  loop(mode?: 'off' | 'track' | 'queue'): 'off' | 'track' | 'queue' {
    if (mode) this.loopMode = mode;
    else
      this.loopMode =
        this.loopMode === 'off' ? 'track' : this.loopMode === 'track' ? 'queue' : 'off';
    return this.loopMode;
  }

  getLoopMode(): 'off' | 'track' | 'queue' {
    return this.loopMode;
  }

  async skip(): Promise<MusicTrack | null> {
    const stoppedTrack = this.currentTrack;
    if (!stoppedTrack) return null;

    const next = this.queue.shift();
    this.ignoreNextEnd = true;
    try {
      await this.player.stopTrack();
    } catch (error) {
      this.ignoreNextEnd = false;
      if (next) this.queue.unshift(next);
      throw error;
    }
    this.currentTrack = null;

    if (next) {
      await this.play(next);
    }
    return stoppedTrack;
  }

  async pause(): Promise<boolean> {
    if (!this.currentTrack) return false;
    await this.player.setPaused(true);
    return true;
  }

  async resume(): Promise<boolean> {
    if (!this.currentTrack) return false;
    await this.player.setPaused(false);
    return true;
  }

  isPaused(): boolean {
    return this.player.paused;
  }

  async setVolume(volume: number): Promise<void> {
    const clamped = Math.max(0, Math.min(100, volume));
    this.volume = clamped;
    await this.player.setGlobalVolume(clamped * 10);
  }

  getVolume(): number {
    return this.volume;
  }

  async seek(positionMs: number): Promise<void> {
    if (!this.currentTrack) return;
    await this.player.seekTo(positionMs);
  }

  getPosition(): number {
    return this.player.position;
  }

  shuffle(): void {
    for (let i = this.queue.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const temp = this.queue[i]!;
      this.queue[i] = this.queue[j]!;
      this.queue[j] = temp;
    }
  }

  /**
   * Liste des noms des auditeurs dans le salon vocal.
   */
  getListeners(): string[] {
    const guild = this.client.guilds.cache.get(this.guildId);
    if (!guild) return [];

    const voiceChannel = guild.members.me?.voice.channel;
    if (!voiceChannel) return [];

    return voiceChannel.members.filter((m) => !m.user.bot).map((m) => m.displayName);
  }

  /**
   * Retourne le nombre d'auditeurs dans le salon vocal.
   */
  getListener(): number {
    const guild = this.client.guilds.cache.get(this.guildId);
    if (!guild) return -1;

    const voiceChannel = guild.members.me?.voice.channel;
    if (!voiceChannel) return -1;

    return voiceChannel.members.size;
  }

  /**
   * Statistiques de lecture du Player (frames, pertes, etc.)
   */
  getPlayerStats(): {
    position: number;
    paused: boolean;
    volume: number;
    listeners: number;
  } {
    return {
      position: this.player.position,
      paused: this.player.paused,
      volume: this.volume,
      listeners: this.getListener(),
    };
  }

  getCurrentTrack(): MusicTrack | null {
    return this.currentTrack;
  }

  getQueue(): MusicTrack[] {
    return this.queue;
  }

  clearQueue(): void {
    this.queue = [];
  }
}
