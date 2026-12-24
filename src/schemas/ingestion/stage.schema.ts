import { z } from 'zod';
import { relativePathSchema } from '../core/file.schema';

export const metadataShapefileStageSchema = z.object({
  metadataShapefilePath: relativePathSchema,
});

export const sourceDestSchema = z.object({
  source: relativePathSchema,
  dest: relativePathSchema,
});

export const uploadFilesTaskSchema = z.object({
  files: z.array(sourceDestSchema).min(1),
});

export const finalizeIngestionStageSchema = z.object({
  tilesetPath: relativePathSchema,
});
