import type { Request, Response } from 'express';
import { Settings } from '../../config/Settings.js';

export async function getSettings(_: Request, res: Response) {
  const enabled = !Settings.bot.maintenance;

  res.json({ enabled });
}
