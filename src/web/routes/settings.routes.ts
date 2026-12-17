import { Router } from 'express';
import { getSettings } from '../controllers/settings.controller';

export const settingsRouter = Router();

settingsRouter.get('/', getSettings);
