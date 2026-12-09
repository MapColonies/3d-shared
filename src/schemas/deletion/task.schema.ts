import { z } from 'zod';
import { STORAGE_PROVIDERS } from '../../constants/core';
import { relativePathSchema } from '../core/file.schema';
import { modelIdSchema } from '../core/job.schema';

export const deleteFilesTaskSchema = z.object({
  storageProvider: z.nativeEnum(STORAGE_PROVIDERS),
  paths: z.array(relativePathSchema).min(1),
});

export const modelTaskSchema = z.object({
  modelId: modelIdSchema,
});
