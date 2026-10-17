import { Request, Response } from 'express';
import { prisma } from '../lib/prisma.js';

export const listSettings = async (req: Request, res: Response): Promise<void> => {
  const settings = await prisma.setting.findMany();
  const settingsMap: Record<string, string> = {};
  for (const s of settings) {
    settingsMap[s.key] = s.value;
  }
  res.json({ success: true, data: settingsMap, items: settings });
};

export const updateSettings = async (req: Request, res: Response): Promise<void> => {
  const { settings } = req.body; // e.g. { GST_RATE: "18", FREE_SHIPPING_THRESHOLD: "50000" }

  if (typeof settings !== 'object') {
    res.status(400).json({ success: false, message: 'settings object required.' });
    return;
  }

  for (const [key, value] of Object.entries(settings)) {
    await prisma.setting.upsert({
      where: { key },
      update: { value: String(value) },
      create: { key, value: String(value) },
    });
  }

  res.json({ success: true, message: 'Settings updated successfully' });
};
