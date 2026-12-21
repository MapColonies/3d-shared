import { z } from 'zod';
import { relativePathSchema } from '../core/file.schema';
import { jobRecordMetadataFields, recordIdSchema, refineRecordRanges } from './metadata.schema';

export const metadataShapefileStageSchema = z.object({
  metadataShapefilePath: relativePathSchema,
});

export const extract3tzStageSchema = z.object({
  archivePath: relativePathSchema,
  tempDir: relativePathSchema,
});

export const uploadStageSchema = z.object({
  sourceDir: relativePathSchema,
  s3KeyPrefix: recordIdSchema,
});

export const uploadFilesTaskSchema = z.object({
  keys: z.array(relativePathSchema).min(1),
});

export const jobRecordMetadataSchema = z.object(jobRecordMetadataFields).strict().superRefine(refineRecordRanges);

export const finalizeIngestionStageSchema = z.object({
  tilesetFilename: z.string().trim().min(1),
  metadata: jobRecordMetadataSchema,
});
