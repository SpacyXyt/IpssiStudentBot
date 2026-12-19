import type { Command } from '../../types/Command.js';

import playCommand from './play.command.js';
import stopCommand from './stop.command.js';
import loopCommand from './loop.command.js';
import nowplayingCommand from './nowplaying.command.js';
import pauseCommands from './pause.commands.js';
import queueCommand from './queue.command.js';
import resumeCommand from './resume.command.js';
import shuffleCommand from './shuffle.command.js';
import skipCommand from './skip.command.js';
import volumeCommand from './volume.command.js';
import leaveCommand from './leave.command.js';

const musicCommands = new Map<string, Command>();

musicCommands.set(playCommand.data.name, playCommand);
musicCommands.set(stopCommand.data.name, stopCommand);
musicCommands.set(loopCommand.data.name, loopCommand);
musicCommands.set(nowplayingCommand.data.name, nowplayingCommand);
musicCommands.set(pauseCommands.data.name, pauseCommands);
musicCommands.set(queueCommand.data.name, queueCommand);
musicCommands.set(resumeCommand.data.name, resumeCommand);
musicCommands.set(shuffleCommand.data.name, shuffleCommand);
musicCommands.set(skipCommand.data.name, skipCommand);
musicCommands.set(volumeCommand.data.name, volumeCommand);
musicCommands.set(leaveCommand.data.name, leaveCommand);

export default musicCommands;
