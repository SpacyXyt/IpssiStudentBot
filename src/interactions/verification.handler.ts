// TODO: Rewrite this file dispatched into the new files created (interactions/*)

import {
  ActionRowBuilder,
  ButtonBuilder,
  type ButtonInteraction,
  ButtonStyle,
  MessageFlags,
  type ModalSubmitInteraction,
} from 'discord.js';
import verificationEmailModal, {
  EMAIL_INPUT_ID,
  EMAIL_MODAL_ID,
} from '../embeds/verification-email.modal.js';
import verificationCodeModal, {
  CODE_INPUT_ID,
  CODE_MODAL_ID,
} from '../embeds/verification-code.modal.js';
import { checkCode, createCode, isValidSchoolEmail } from '../services/VerificationService.js';
import { sendVerificationMail } from '../services/MailService.js';
import logger from '../utils/logger.js';
import { guildRepository } from '../repositories/guild.repository.js';

const failMessages = {
  expired: 'Code expiré ou inexistant, recommence la vérification.',
  too_many_attempts: 'Trop d’essais, recommence la vérification.',
  invalid: 'Code incorrect, réessaie.',
} as const;

export async function handleVerification(
  interaction: ButtonInteraction | ModalSubmitInteraction,
): Promise<boolean> {
  // 1. Bouton "Se vérifier" -> modal email
  if (interaction.isButton() && interaction.customId === 'verify_button') {
    await interaction.showModal(verificationEmailModal);
    return true;
  }

  // 2. Soumission de l'email -> envoi du code
  if (interaction.isModalSubmit() && interaction.customId === EMAIL_MODAL_ID) {
    if (!interaction.inGuild()) return true;

    const email = interaction.fields.getTextInputValue(EMAIL_INPUT_ID).trim().toLowerCase();

    if (!isValidSchoolEmail(email)) {
      await interaction.reply({
        content: "L'email doit se terminer par @ecole-ipssi.net.",
        flags: MessageFlags.Ephemeral,
      });
      return true;
    }

    await interaction.deferReply({ flags: MessageFlags.Ephemeral });

    const result = createCode(interaction.guildId, interaction.user.id, email);

    if (!result.ok) {
      await interaction.editReply(`Attends ${result.wait}s avant de redemander un code.`);
      return true;
    }

    try {
      await sendVerificationMail(email, result.code);
    } catch (error) {
      logger.error({ err: error }, 'Failed to send verification mail');
      await interaction.editReply("Impossible d'envoyer le mail, réessaie plus tard.");
      return true;
    }

    await interaction.editReply({
      content: `Un code a été envoyé à **${email}**. Il est valable 10 minutes.`,
      components: [
        new ActionRowBuilder<ButtonBuilder>().addComponents(
          new ButtonBuilder()
            .setCustomId('verify_code_button')
            .setLabel('Entrer le code')
            .setStyle(ButtonStyle.Primary),
        ),
      ],
    });
    return true;
  }

  // 3. Bouton "Entrer le code" -> modal code
  if (interaction.isButton() && interaction.customId === 'verify_code_button') {
    await interaction.showModal(verificationCodeModal);
    return true;
  }

  // 4. Soumission du code -> vérification
  if (interaction.isModalSubmit() && interaction.customId === CODE_MODAL_ID) {
    if (!interaction.inGuild()) return true;

    const code = interaction.fields.getTextInputValue(CODE_INPUT_ID);
    const result = checkCode(interaction.guildId, interaction.user.id, code);

    if (!result.ok) {
      await interaction.reply({
        content: failMessages[result.reason],
        flags: MessageFlags.Ephemeral,
      });
      return true;
    }

    const roleIds = await guildRepository.getVerificationRoles(interaction.guildId);
    const member = await interaction.guild?.members.fetch(interaction.user.id);

    try {
      await member?.roles.add(roleIds);
    } catch (error) {
      logger.error({ err: error }, 'Failed to give verification roles');
      await interaction.reply({
        content: 'Verified, but I could not give you the roles. Contact an admin.',
        flags: MessageFlags.Ephemeral,
      });
      return true;
    }

    await interaction.reply({
      content: 'Tu es vérifié !',
      flags: MessageFlags.Ephemeral,
    });
    return true;
  }

  return false;
}
