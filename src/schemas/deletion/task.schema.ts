import { z } from 'zod';
import { STORAGE_PROVIDERS } from '../../constants/core';
import { recordIdSchema } from '../ingestion/metadata.schema';
import { relativePathSchema } from '../core/file.schema';

export const deleteFilesTaskSchema = z.object({
  storageProvider: z.nativeEnum(STORAGE_PROVIDERS),
  paths: z.array(relativePathSchema).min(1),
});

export const recordIdTaskSchema = z.object({
  recordId: recordIdSchema,
});
