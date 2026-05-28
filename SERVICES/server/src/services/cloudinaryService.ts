import { uploadToCloudinary, UploadResult } from '../config/cloudinary';
import logger from '../utils/logger';
import { ApiError } from '../utils/ApiError';

/**
 * Upload one or more image buffers to Cloudinary concurrently
 */
export const uploadImages = async (
  files: Express.Multer.File[],
  folder = 'complaints'
): Promise<string[]> => {
  if (!files || files.length === 0) return [];

  try {
    const results: UploadResult[] = await Promise.all(
      files.map((file) => uploadToCloudinary(file.buffer, folder))
    );
    return results.map((r) => r.url);
  } catch (error) {
    logger.error('Image upload batch failed:', error);
    throw ApiError.internal('Failed to upload images. Please try again.');
  }
};

/**
 * Upload a single buffer
 */
export const uploadSingleImage = async (
  buffer: Buffer,
  folder = 'complaints'
): Promise<string> => {
  try {
    const result = await uploadToCloudinary(buffer, folder);
    return result.url;
  } catch (error) {
    logger.error('Single image upload failed:', error);
    throw ApiError.internal('Failed to upload image. Please try again.');
  }
};
