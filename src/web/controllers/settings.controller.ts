import type { Request, Response } from 'express';
import { Settings } from '../../config/Settings';

export async function getSettings(
  req: Request,
  res: Response
) {
  const enabled = !Settings.bot.maintenance;

  res.json({ enabled });
}