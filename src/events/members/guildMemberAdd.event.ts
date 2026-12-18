import { Events } from 'discord.js';

import client from '../../client.js';
import logger from '../../utils/logger.js';
import { studentRepository } from '../../repositories/student.repository.js';

client.on(Events.GuildMemberAdd, async (member) => {
  if (member.user.bot) return;

  const user = await studentRepository.getOrCreate(member.id);

  logger.debug(`${member.user.tag} joined the server. (Verified: ${user.verified})`);
});
