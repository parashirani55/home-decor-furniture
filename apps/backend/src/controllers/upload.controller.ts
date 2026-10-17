import { Request, Response } from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const uploadImage = async (req: Request, res: Response): Promise<void> => {
  try {
    const { file, filename, folder = 'catalog' } = req.body;

    if (!file) {
      res.status(400).json({ success: false, message: 'File payload is required.' });
      return;
    }

    // Determine target directory
    const targetDir = path.join(__dirname, `../../public/uploads/${folder}`);
    if (!fs.existsSync(targetDir)) {
      fs.mkdirSync(targetDir, { recursive: true });
    }

    // Extract mime type and base64 string
    let base64Data = file;
    let extension = 'png';

    const matches = file.match(/^data:([A-Za-z-+\/]+);base64,(.+)$/);
    if (matches && matches.length === 3) {
      const mime = matches[1];
      base64Data = matches[2];
      if (mime.includes('jpeg') || mime.includes('jpg')) extension = 'jpg';
      else if (mime.includes('png')) extension = 'png';
      else if (mime.includes('webp')) extension = 'webp';
      else if (mime.includes('svg')) extension = 'svg';
    } else if (filename) {
      const ext = path.extname(filename).replace('.', '').toLowerCase();
      if (ext) extension = ext;
    }

    // Generate safe clean filename with timestamp
    const baseName = filename
      ? path.basename(filename, path.extname(filename)).toLowerCase().replace(/[^a-z0-9_-]/g, '_')
      : 'varina_product';
    const uniqueFilename = `${baseName}_${Date.now()}.${extension}`;
    const filePath = path.join(targetDir, uniqueFilename);

    // Save buffer
    const buffer = Buffer.from(base64Data, 'base64');
    fs.writeFileSync(filePath, buffer);

    const publicUrl = `/uploads/${folder}/${uniqueFilename}`;
    const fullUrl = `http://localhost:5000${publicUrl}`;

    res.json({
      success: true,
      message: 'Product image uploaded successfully.',
      data: {
        filename: uniqueFilename,
        path: publicUrl,
        url: fullUrl,
      },
    });
  } catch (error: any) {
    console.error('File upload error:', error);
    res.status(500).json({ success: false, message: error.message || 'File upload failed.' });
  }
};
