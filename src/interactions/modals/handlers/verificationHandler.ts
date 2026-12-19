import {
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  MessageFlags,
  ModalSubmitInteraction,
} from 'discord.js';
import { CODE_INPUT_ID, CODE_MODAL_ID } from '../../../embeds/verification-code.modal.js';
import { EMAIL_INPUT_ID, EMAIL_MODAL_ID } from '../../../embeds/verification-email.modal.js';
import {
  checkCode,
  createCode,
  isValidSchoolEmail,
} from '../../../services/VerificationService.js';
import { guildRepository } from '../../../repositories/guild.repository.js';
import logger from '../../../utils/logger.js';
import { sendVerificationMail } from '../../../services/MailService.js';
import { VERIFY_CODE_BUTTON_ID } from '../../buttons/handlers/verification/verificationHandler.js';

const FAIL_MESSAGES = {
  expired: 'Code expiré ou inexistant, recommence la vérification.',
  too_many_attempts: 'Trop d’essais, recommence la vérification.',
  invalid: 'Code incorrect, réessaie.',
} as const;

export async function handleVerificationModal(interaction: ModalSubmitInteraction): Promise<void> {
  if (!interaction.inGuild()) return;

  switch (interaction.customId) {
    case EMAIL_MODAL_ID:
      await handleEmailModal(interaction);
      break;
    case CODE_MODAL_ID:
      await handleCodeModal(interaction);
      break;
  }
}

async function handleEmailModal(interaction: ModalSubmitInteraction): Promise<void> {
  const email = interaction.fields.getTextInputValue(EMAIL_INPUT_ID).trim().toLowerCase();
  if (!isValidSchoolEmail(email)) {
    await interaction.reply({
      content: `L'email doit se terminer par '@ecole-ipssi.net'.`, // ${EMAIL_SUFFIX}
      flags: MessageFlags.Ephemeral,
    });
    return;
  }
  await interaction.deferReply({ flags: MessageFlags.Ephemeral });
  const result = createCode(interaction.guildId!, interaction.user.id, email);
  if (!result.ok) {
    await interaction.editReply(`Attends ${result.wait}s avant de redemander un code.`);
    return;
  }
  try {
    await sendVerificationMail(email, result.code);
  } catch (error) {
    logger.error({ err: error }, 'Failed to send verification mail');
    await interaction.editReply("Impossible d'envoyer le mail, réessaie plus tard.");
    return;
  }
  await interaction.editReply({
    content: `Un code a été envoyé à **${email}**. Il est valable 10 minutes.`,
    components: [
      new ActionRowBuilder<ButtonBuilder>().addComponents(
        new ButtonBuilder()
          .setCustomId(VERIFY_CODE_BUTTON_ID)
          .setLabel('Entrer le code')
          .setStyle(ButtonStyle.Primary),
      ),
    ],
  });
}

async function handleCodeModal(interaction: ModalSubmitInteraction): Promise<void> {
  const code = interaction.fields.getTextInputValue(CODE_INPUT_ID);
  const result = checkCode(interaction.guildId!, interaction.user.id, code);
  if (!result.ok) {
    await interaction.reply({
      content: FAIL_MESSAGES[result.reason],
      flags: MessageFlags.Ephemeral,
    });
    return;
  }
  const roleIds = await guildRepository.getVerificationRoles(interaction.guildId!);
  const member = await interaction.guild?.members.fetch(interaction.user.id);
  try {
    await member?.roles.add(roleIds);
  } catch (error) {
    logger.error({ err: error }, 'Failed to give verification roles');
    await interaction.reply({
      content: 'Verified, but I could not give you the roles. Contact an admin.',
      flags: MessageFlags.Ephemeral,
    });
    return;
  }
  await interaction.reply({ content: 'Tu es vérifié !', flags: MessageFlags.Ephemeral });
}
