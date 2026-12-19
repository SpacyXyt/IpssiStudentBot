import { ApplicationCommandOptionChoiceData } from 'discord.js';
import { MusicTrack } from '../types/music/Track.js';

const toTrackChoices = (tracks: MusicTrack[]): ApplicationCommandOptionChoiceData[] =>
  tracks.map((track) => ({
    name: `${track.title.slice(0, 50)}`,
    value: `${track.encoded.slice(0, 50)}`,
  }));

export default toTrackChoices;
