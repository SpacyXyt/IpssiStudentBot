import type { Client } from 'discord.js';
import { Shoukaku, Connectors } from 'shoukaku';
import { musicConfig } from '../../config/music.js';
import onReady from '../../events/shoukaku/onReady.js';
import onError from '../../events/shoukaku/onError.js';
import onClose from '../../events/shoukaku/onClose.js';
import onDisconnect from '../../events/shoukaku/onDisconnect.js';
import { MusicPlayer } from './PlayerService.js';

export class LavalinkService {
  private readonly client: Client;
  private readonly shoukaku: Shoukaku;
  private readonly players: Map<string, MusicPlayer>;

  constructor(client: Client) {
    this.client = client;
    this.shoukaku = new Shoukaku(new Connectors.DiscordJS(client), musicConfig.nodes, {
      reconnectTries: Infinity,
      resume: true,
    });
    this.players = new Map<string, MusicPlayer>();

    this.registerEvents();
  }

  private registerEvents(): void {
    this.shoukaku.on('ready', onReady);
    this.shoukaku.on('error', onError);
    this.shoukaku.on('close', onClose);
    this.shoukaku.on('disconnect', onDisconnect);
  }

  get manager(): Shoukaku {
    return this.shoukaku;
  }

  async resolve(identifier: string) {
    const node = this.shoukaku.options.nodeResolver(this.shoukaku.nodes);

    if (!node) {
      throw new Error('No available Lavalink node');
    }

    return node.rest.resolve(identifier);
  }

  getPlayer(guildId: string): MusicPlayer | null {
    const player = this.players.get(guildId);
    return player ?? null;
  }

  async createPlayer(guildId: string, channelId: string): Promise<MusicPlayer | null> {
    if (this.players.has(guildId)) return this.players.get(guildId) ?? null;
    const guild = this.client.guilds.cache.get(guildId);
    if (!guild) throw new Error(`Guild ${guildId} is not available in the client cache`);

    const _player = await this.join(guildId, channelId, guild.shardId);
    if (!_player) return null;
    this.players.set(guildId, new MusicPlayer(guildId, _player));
    return this.players.get(guildId) ?? null;
  }

  getPlayers() {
    return this.shoukaku.players;
  }

  private async join(guildId: string, channelId: string, shardId: number) {
    return this.shoukaku.joinVoiceChannel({
      guildId,
      channelId,
      shardId,
      deaf: true,
    });
  }

  async leave(guildId: string): Promise<void> {
    const player = this.players.get(guildId);
    if (player) {
      await player.stop();
      this.players.delete(guildId);
    }
    await this.shoukaku.leaveVoiceChannel(guildId);
  }
}
