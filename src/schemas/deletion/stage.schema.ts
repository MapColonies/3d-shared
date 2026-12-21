import { z } from 'zod';
import { STORAGE_PROVIDERS } from '../../constants/core';
import { relativePathSchema } from '../core/file.schema';

export const deleteFilesStageSchema = z.object({
  storageProvider: z.nativeEnum(STORAGE_PROVIDERS),
  paths: z.array(relativePathSchema).min(1),
});
