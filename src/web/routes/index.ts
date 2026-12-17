import { Router } from 'express';
import { settingsRouter } from './settings.routes.js';

export const router = Router();

router.use('/settings', settingsRouter);
