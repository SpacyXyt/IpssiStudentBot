import { Router } from 'express';
import { settingsRouter } from './settings.routes';

export const router = Router();

router.use('/settings', settingsRouter);
