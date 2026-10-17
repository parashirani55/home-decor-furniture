import { Request, Response } from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const uploadImage = async (req: Request, res: Response): Promise<void> => {
  try {
    const { file, filename, files, folder = 'catalog' } = req.body;

    // Determine target directory
    const targetDir = path.join(__dirname, `../../public/uploads/${folder}`);
    if (!fs.existsSync(targetDir)) {
      fs.mkdirSync(targetDir, { recursive: true });
    }

    const saveFileBuffer = (fileStr: string, name?: string) => {
      let base64Data = fileStr;
      let extension = 'png';

      const matches = fileStr.match(/^data:([A-Za-z-+\/]+);base64,(.+)$/);
      if (matches && matches.length === 3) {
        const mime = matches[1];
        base64Data = matches[2];
        if (mime.includes('jpeg') || mime.includes('jpg')) extension = 'jpg';
        else if (mime.includes('png')) extension = 'png';
        else if (mime.includes('webp')) extension = 'webp';
        else if (mime.includes('svg')) extension = 'svg';
      } else if (name) {
        const ext = path.extname(name).replace('.', '').toLowerCase();
        if (ext) extension = ext;
      }

      const baseName = name
        ? path.basename(name, path.extname(name)).toLowerCase().replace(/[^a-z0-9_-]/g, '_')
        : 'varina_product';
      const uniqueFilename = `${baseName}_${Date.now()}_${Math.floor(100 + Math.random() * 900)}.${extension}`;
      const filePath = path.join(targetDir, uniqueFilename);

      const buffer = Buffer.from(base64Data, 'base64');
      fs.writeFileSync(filePath, buffer);

      const publicUrl = `/uploads/${folder}/${uniqueFilename}`;
      const fullUrl = `http://localhost:5000${publicUrl}`;
      return { filename: uniqueFilename, path: publicUrl, url: fullUrl };
    };

    // Multiple file batch upload
    if (Array.isArray(files) && files.length > 0) {
      const results = files.map((f: any) => {
        const fData = typeof f === 'string' ? f : f.file;
        const fName = typeof f === 'object' ? f.filename : undefined;
        return saveFileBuffer(fData, fName);
      });

      res.json({
        success: true,
        message: `${results.length} images uploaded successfully.`,
        data: {
          items: results,
          urls: results.map((r) => r.url),
          paths: results.map((r) => r.path),
        },
      });
      return;
    }

    // Single file upload
    if (!file) {
      res.status(400).json({ success: false, message: 'File payload is required.' });
      return;
    }

    const singleResult = saveFileBuffer(file, filename);

    res.json({
      success: true,
      message: 'Product image uploaded successfully.',
      data: singleResult,
    });
  } catch (error: any) {
    console.error('File upload error:', error);
    res.status(500).json({ success: false, message: error.message || 'File upload failed.' });
  }
};
