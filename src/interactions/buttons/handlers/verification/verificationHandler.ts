import { ButtonInteraction } from 'discord.js';
import verificationCodeModal from '../../../../embeds/verification-code.modal.js';
import verificationEmailModal from '../../../../embeds/verification-email.modal.js';
export const VERIFY_BUTTON_ID = 'verify_button';
export const VERIFY_CODE_BUTTON_ID = 'verify_code_button';

// Gestion des boutons
export async function handleVerifyButtons(interaction: ButtonInteraction): Promise<void> {
  switch (interaction.customId) {
    case VERIFY_BUTTON_ID:
      await interaction.showModal(verificationEmailModal);
      return;
    case VERIFY_CODE_BUTTON_ID:
      await interaction.showModal(verificationCodeModal);
      return;
    default:
      return;
  }
}
