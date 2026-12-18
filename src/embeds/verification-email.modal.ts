// modals/verification-email.modal.ts
import { ActionRowBuilder, ModalBuilder, TextInputBuilder, TextInputStyle } from 'discord.js';

export const EMAIL_MODAL_ID = 'verification_email_modal';
export const EMAIL_INPUT_ID = 'verification_email';

export default new ModalBuilder()
  .setCustomId(EMAIL_MODAL_ID)
  .setTitle('Vérification - Email')
  .addComponents(
    new ActionRowBuilder<TextInputBuilder>().addComponents(
      new TextInputBuilder()
        .setCustomId(EMAIL_INPUT_ID)
        .setLabel('Ton email IPSSI')
        .setStyle(TextInputStyle.Short)
        .setPlaceholder('prenom.nom@ecole-ipssi.net')
        .setMinLength(14)
        .setMaxLength(100)
        .setRequired(true),
    ),
  );
