import {
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  ChannelType,
  type ChatInputCommandInteraction,
  EmbedBuilder,
  MessageFlags,
  PermissionFlagsBits,
  type Role,
  SlashCommandBuilder,
} from 'discord.js';
import client from '../../client.js';
import { guildRepository } from '../../repositories/guild.repository.js';
import logger from '../../utils/logger.js';
import { calendarRepository } from '../../repositories/calendar.repository.js';
import { fetchEvents } from '../../services/calendar.service.js';
import { syncCalendar } from '../../services/calendar.sync.js';

const MAX_ROLES = 5;

const data = new SlashCommandBuilder()
  .setName('setup')
  .setDescription('Configure the bot settings')
  .setDefaultMemberPermissions(PermissionFlagsBits.Administrator)
  .addSubcommandGroup((group) =>
    group
      .setName('verification')
      .setDescription('Configure the verification system.')
      .addSubcommand((sub) =>
        sub
          .setName('channel')
          .setDescription('Set the verification channel.')
          .addChannelOption((option) =>
            option
              .setName('channel')
              .setDescription('The verification channel')
              .addChannelTypes(ChannelType.GuildText)
              .setRequired(true),
          ),
      )
      .addSubcommand((sub) => {
        sub
          .setName('role')
          .setDescription('Add or remove the roles given after verification.')
          .addStringOption((option) =>
            option
              .setName('action')
              .setDescription('Add or remove roles')
              .setRequired(true)
              .addChoices({ name: 'Add', value: 'add' }, { name: 'Remove', value: 'remove' }),
          )
          .addRoleOption((option) =>
            option.setName('role_1').setDescription('Role').setRequired(true),
          );

        // Les options obligatoires doivent venir avant les optionnelles
        for (let i = 2; i <= MAX_ROLES; i++) {
          sub.addRoleOption((option) =>
            option.setName(`role_${i}`).setDescription('Another role (optional)'),
          );
        }

        return sub;
      }),
  )
  .addSubcommandGroup((group) =>
    group
      .setName('calendar')
      .setDescription('Configure the calendar channels.')
      .addSubcommand((sub) =>
        sub
          .setName('add')
          .setDescription('Link a channel to an ICS calendar.')
          .addChannelOption((o) =>
            o
              .setName('channel')
              .setDescription('The calendar channel')
              .addChannelTypes(ChannelType.GuildText)
              .setRequired(true),
          )
          .addStringOption((o) =>
            o.setName('url').setDescription('URL of the .ics file').setRequired(true),
          )
          .addStringOption((o) =>
            o.setName('name').setDescription('Calendar name').setMaxLength(100),
          ),
      )
      .addSubcommand((sub) =>
        sub
          .setName('remove')
          .setDescription('Unlink a calendar channel.')
          .addChannelOption((o) =>
            o
              .setName('channel')
              .setDescription('The calendar channel')
              .addChannelTypes(ChannelType.GuildText)
              .setRequired(true),
          ),
      )
      .addSubcommand((sub) => sub.setName('list').setDescription('List the calendars.')),
  );

async function addCalendar(interaction: ChatInputCommandInteraction, guildId: string) {
  const channel = interaction.options.getChannel('channel', true, [ChannelType.GuildText]);
  const url = interaction.options.getString('url', true).trim();
  const name = interaction.options.getString('name') ?? channel.name;

  if (!/^https:\/\//i.test(url) || url.length > 500) {
    await interaction.editReply('The URL must start with https:// (500 characters max).');
    return;
  }

  if (await calendarRepository.getByChannel(channel.id)) {
    await interaction.editReply(`${channel} already has a calendar. Remove it first.`);
    return;
  }

  try {
    await fetchEvents(url);
  } catch (error) {
    logger.warn({ err: error }, 'Invalid ICS url');
    await interaction.editReply('Unable to read a valid .ics file at this URL.');
    return;
  }

  const calendar = await calendarRepository.create({
    guildId,
    channelId: channel.id,
    name,
    icsUrl: url,
  });

  try {
    await syncCalendar(client, calendar);
    await interaction.editReply(`Calendar **${name}** linked to ${channel}.`);
  } catch (error) {
    logger.error({ err: error }, 'First calendar sync failed');
    await calendarRepository.delete(calendar.id);
    await interaction.editReply('Setup failed. Check my permissions in that channel.');
  }
}

async function removeCalendar(interaction: ChatInputCommandInteraction) {
  const channel = interaction.options.getChannel('channel', true, [ChannelType.GuildText]);
  const calendar = await calendarRepository.getByChannel(channel.id);

  if (!calendar) {
    await interaction.editReply(`${channel} has no calendar.`);
    return;
  }

  const messages = await calendarRepository.getMessages(calendar.id);
  for (const row of messages) {
    await channel.messages.delete(row.messageId).catch(() => {});
  }
  await calendarRepository.delete(calendar.id);

  await interaction.editReply(`Calendar removed from ${channel}.`);
}

async function listCalendars(interaction: ChatInputCommandInteraction, guildId: string) {
  const calendars = await calendarRepository.getByGuild(guildId);

  await interaction.editReply(
    calendars.length
      ? calendars.map((c) => `• **${c.name}** → <#${c.channelId}>`).join('\n')
      : 'No calendar configured.',
  );
}

async function setVerificationChannel(interaction: ChatInputCommandInteraction, guildId: string) {
  const channel = interaction.options.getChannel('channel', true, [ChannelType.GuildText]);

  try {
    await guildRepository.setVerificationChannelId(guildId, channel.id);

    const embed = new EmbedBuilder()
      .setColor(0x5865f2)
      .setTitle('Vérification')
      .setDescription(
        [
          'Pour accéder au serveur, vérifie ton identité avec ton adresse email scolaire.',
          '',
          '**Comment ça marche ?**',
          '1. Clique sur le bouton **Se vérifier**',
          '2. Entre ton email `@ecole-ipssi.net`',
          '3. Saisis le code reçu par mail',
        ].join('\n'),
      )
      .setFooter({ text: 'Le code est valable 10 minutes.' });

    await channel.send({
      embeds: [embed],
      components: [
        new ActionRowBuilder<ButtonBuilder>().addComponents(
          new ButtonBuilder()
            .setCustomId('verify_button')
            .setLabel('Se vérifier')
            .setStyle(ButtonStyle.Success),
        ),
      ],
    });

    await interaction.editReply(`Verification channel set to ${channel}.`);
  } catch (error) {
    logger.error({ err: error }, 'Failed to setup verification channel');
    await interaction.editReply('Setup failed. Check my permissions in that channel.');
  }
}

async function setVerificationRoles(interaction: ChatInputCommandInteraction, guildId: string) {
  const action = interaction.options.getString('action', true) as 'add' | 'remove';

  // Récupère role_1..role_5 sans doublons
  const selected = new Map<string, Role>();
  for (let i = 1; i <= MAX_ROLES; i++) {
    const option = interaction.options.getRole(`role_${i}`);
    const role = option && interaction.guild?.roles.cache.get(option.id);
    if (role) selected.set(role.id, role);
  }

  const roles = [...selected.values()];

  try {
    if (action === 'add') {
      const botHighest = interaction.guild?.members.me?.roles.highest;

      const invalid = roles.filter(
        (role) =>
          role.id === guildId ||
          role.managed ||
          (botHighest && role.comparePositionTo(botHighest) >= 0),
      );

      if (invalid.length > 0) {
        await interaction.editReply(
          `I can't assign these roles (@everyone, bot-managed, or above my highest role): ${invalid.join(', ')}`,
        );
        return;
      }

      await guildRepository.addVerificationRoles(
        guildId,
        roles.map((role) => role.id),
      );
      await interaction.editReply(`Added to verification roles: ${roles.join(', ')}`);
    } else {
      await guildRepository.removeVerificationRoles(
        guildId,
        roles.map((role) => role.id),
      );
      await interaction.editReply(`Removed from verification roles: ${roles.join(', ')}`);
    }
  } catch (error) {
    logger.error({ err: error }, 'Failed to update verification roles');
    await interaction.editReply('Failed to update the verification roles.');
  }
}

async function execute(interaction: ChatInputCommandInteraction) {
  await interaction.deferReply({ flags: MessageFlags.Ephemeral });

  if (!interaction.inGuild()) {
    await interaction.editReply('This command can only be used in a server.');
    return;
  }

  const group = interaction.options.getSubcommandGroup();
  const sub = interaction.options.getSubcommand();

  if (group === 'verification' && sub === 'channel') {
    await setVerificationChannel(interaction, interaction.guildId);
  } else if (group === 'verification' && sub === 'role') {
    await setVerificationRoles(interaction, interaction.guildId);
  } else if (group === 'calendar' && sub === 'add') {
    await addCalendar(interaction, interaction.guildId);
  } else if (group === 'calendar' && sub === 'remove') {
    await removeCalendar(interaction);
  } else if (group === 'calendar' && sub === 'list') {
    await listCalendars(interaction, interaction.guildId);
  } else {
    await interaction.editReply('Unknown subcommand.');
  }
}

export default { data, execute };
