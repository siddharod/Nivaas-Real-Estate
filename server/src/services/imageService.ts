import crypto from 'node:crypto';
import { getImageKitClient } from '../config/imagekit.js';
import type { IPropertyImage } from '../models/Property.js';
import { AppError } from '../utils/AppError.js';

export async function uploadPropertyImages(
  files: Express.Multer.File[],
  folder = '/nivaas/properties'
): Promise<IPropertyImage[]> {
  if (files.length === 0) {
    return [];
  }

  const imagekit = getImageKitClient();
  if (!imagekit) {
    throw new AppError(
      'ImageKit CDN is not configured on the server.',
      503,
      'IMAGEKIT_NOT_CONFIGURED'
    );
  }

  const uploads = await Promise.all(
    files.map(async (file, index) => {
      const ext = file.originalname.split('.').pop()?.toLowerCase() || 'jpg';
      const uniqueName = `nivaas-${Date.now()}-${index}-${crypto.randomBytes(4).toString('hex')}.${ext}`;
      const result = await imagekit.upload({
        file: file.buffer,
        fileName: uniqueName,
        folder,
        useUniqueFileName: false,
      });

      return {
        url: result.url,
        fileId: result.fileId,
        thumbnailUrl: result.thumbnailUrl ?? result.url,
      };
    })
  );

  return uploads;
}

export async function deleteImageKitFiles(fileIds: string[]): Promise<void> {
  const imagekit = getImageKitClient();
  if (!imagekit || fileIds.length === 0) {
    return;
  }

  await Promise.allSettled(
    fileIds
      .filter((id) => Boolean(id) && !id.startsWith('seed-') && !id.startsWith('external-'))
      .map((fileId) => imagekit.deleteFile(fileId))
  );
}
