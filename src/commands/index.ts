import setupCommand from './admin/setup.command.js';
import type { Command } from '../types/Command.js';

const commands = new Map<string, Command>();

commands.set(setupCommand.data.name, setupCommand);

export default commands;
