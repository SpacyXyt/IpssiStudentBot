// modals/verification-code.modal.ts
import { ActionRowBuilder, ModalBuilder, TextInputBuilder, TextInputStyle } from 'discord.js';

export const CODE_MODAL_ID = 'verification_code_modal';
export const CODE_INPUT_ID = 'verification_code';

export default new ModalBuilder()
  .setCustomId(CODE_MODAL_ID)
  .setTitle('Vérification - Code')
  .addComponents(
    new ActionRowBuilder<TextInputBuilder>().addComponents(
      new TextInputBuilder()
        .setCustomId(CODE_INPUT_ID)
        .setLabel('Code reçu par mail')
        .setStyle(TextInputStyle.Short)
        .setPlaceholder('123456')
        .setMinLength(6)
        .setMaxLength(6)
        .setRequired(true),
    ),
  );
