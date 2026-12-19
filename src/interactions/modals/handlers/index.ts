import { ModalSubmitInteraction } from 'discord.js';
import { EMAIL_MODAL_ID } from '../../../embeds/verification-email.modal.js';
import { CODE_MODAL_ID } from '../../../embeds/verification-code.modal.js';
import { handleVerificationModal } from './verificationHandler.js';

type ModalHandler = (interaction: ModalSubmitInteraction) => Promise<void>;

const modalHandlers = new Map<string, ModalHandler>();

modalHandlers.set(EMAIL_MODAL_ID, handleVerificationModal);
modalHandlers.set(CODE_MODAL_ID, handleVerificationModal);

export default modalHandlers;
