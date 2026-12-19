import { ButtonInteraction } from 'discord.js';
import {
  handleVerifyButtons,
  VERIFY_BUTTON_ID,
  VERIFY_CODE_BUTTON_ID,
} from './verification/verificationHandler.js';

type ButtonHandler = (interaction: ButtonInteraction) => Promise<void>;
const buttonsHandlers = new Map<string, ButtonHandler>();

buttonsHandlers.set(VERIFY_BUTTON_ID, handleVerifyButtons);
buttonsHandlers.set(VERIFY_CODE_BUTTON_ID, handleVerifyButtons);

export default buttonsHandlers;
