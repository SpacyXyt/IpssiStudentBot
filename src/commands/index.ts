import type { Command } from '../types/Command.js';
import { mergeMap } from '../utils/MapUtils.js';
import setupCommand from './admin/setup.command.js';
import musicCommands from './music/index.js';

let commands = new Map<string, Command>();

commands = mergeMap(commands, musicCommands);
commands.set(setupCommand.data.name, setupCommand);

export default commands;
