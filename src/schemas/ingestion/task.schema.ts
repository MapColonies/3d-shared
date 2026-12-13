import { z } from 'zod';
import { relativePathSchema } from '../core/file.schema';
import { jobRecordMetadataFields, recordIdSchema, refineRecordRanges } from './metadata.schema';

export const validateShapefilesTaskSchema = z.object({
  recordId: recordIdSchema,
  metadataShapefilePath: relativePathSchema,
});

export const extract3tzTaskSchema = z.object({
  archivePath: relativePathSchema,
  tempDir: relativePathSchema,
});

export const planUploadTaskSchema = z.object({
  sourceDir: relativePathSchema,
  s3KeyPrefix: recordIdSchema,
});

export const uploadFilesTaskSchema = planUploadTaskSchema.extend({
  keys: z.array(relativePathSchema).min(1),
});

export const insertPartsTaskSchema = z.object({
  recordId: recordIdSchema,
  metadataShapefilePath: relativePathSchema,
});

export const jobRecordMetadataSchema = z.object(jobRecordMetadataFields).strict().superRefine(refineRecordRanges);

export const insertRecordTaskSchema = z.object({
  recordId: recordIdSchema,
  tilesetFilename: z.string().trim().min(1),
  metadata: jobRecordMetadataSchema,
});
