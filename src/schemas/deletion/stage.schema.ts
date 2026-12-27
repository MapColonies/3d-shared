import { z } from 'zod';
import { STORAGE_PROVIDERS } from '../../constants/core';
import { relativePathSchema } from '../core/file.schema';

const PATH_SEPARATORS = /[\\/]/;
const ROOT_SEGMENTS = ['', '.'];

const isStorageRoot = (dir: string): boolean => dir.split(PATH_SEPARATORS).every((segment) => ROOT_SEGMENTS.includes(segment.trim()));

export const deleteFilesStageSchema = z.object({
  storageProvider: z.nativeEnum(STORAGE_PROVIDERS),
  dir: relativePathSchema.refine((dir) => !isStorageRoot(dir), { message: 'must not be the storage root' }),
});
