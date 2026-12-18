import crypto from 'node:crypto';
import { getImageKitClient } from '../config/imagekit.js';
import { hasValidFileSignature } from '../middleware/upload.js';
import type { IPropertyImage } from '../models/Property.js';
import { AppError } from '../utils/AppError.js';

export interface UploadedDocumentResult {
  url: string;
  fileId: string;
  name: string;
  mimeType: string;
}

function assertValidSignatures(files: Express.Multer.File[]): void {
  for (const file of files) {
    if (!hasValidFileSignature(file.buffer, file.mimetype)) {
      throw new AppError(
        `File "${file.originalname}" failed content signature verification.`,
        400,
        'INVALID_FILE_SIGNATURE'
      );
    }
  }
}

export async function uploadPropertyImages(
  files: Express.Multer.File[],
  folder = '/nivaas/properties'
): Promise<IPropertyImage[]> {
  if (files.length === 0) {
    return [];
  }

  assertValidSignatures(files);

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

export async function uploadVerificationDocuments(
  files: Express.Multer.File[],
  folder = '/nivaas/verifications'
): Promise<UploadedDocumentResult[]> {
  if (files.length === 0) {
    return [];
  }

  assertValidSignatures(files);

  const imagekit = getImageKitClient();
  if (!imagekit) {
    throw new AppError(
      'ImageKit CDN is not configured for document storage.',
      503,
      'IMAGEKIT_NOT_CONFIGURED'
    );
  }

  return Promise.all(
    files.map(async (file, index) => {
      const ext = file.originalname.split('.').pop()?.toLowerCase() || 'pdf';
      const uniqueName = `nivaas-doc-${Date.now()}-${index}-${crypto.randomBytes(4).toString('hex')}.${ext}`;
      const result = await imagekit.upload({
        file: file.buffer,
        fileName: uniqueName,
        folder,
        useUniqueFileName: false,
        isPrivateFile: false,
      });

      return {
        url: result.url,
        fileId: result.fileId,
        name: file.originalname.slice(0, 120),
        mimeType: file.mimetype,
      };
    })
  );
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
