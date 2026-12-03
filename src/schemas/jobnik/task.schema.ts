import { z } from 'zod';
import { STORAGE_PROVIDERS } from '../../constants/jobnik';
import { jobRecordMetadataFields, recordIdSchema, refineRecordRanges } from '../core/metadata.schema';
import { relativePathSchema } from './common.schema';

export const validateShapefilesTaskSchema = z.object({
  modelId: recordIdSchema,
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

export const deleteFilesTaskSchema = z.object({
  storageProvider: z.nativeEnum(STORAGE_PROVIDERS),
  paths: z.array(relativePathSchema).min(1),
});

export const insertPartsTaskSchema = z.object({
  modelId: recordIdSchema,
  metadataShapefilePath: relativePathSchema,
});

export const jobRecordMetadataSchema = z.object(jobRecordMetadataFields).strict().superRefine(refineRecordRanges);

export const insertRecordTaskSchema = z.object({
  modelId: recordIdSchema,
  tilesetFilename: z.string().trim().min(1),
  metadata: jobRecordMetadataSchema,
});

export const modelTaskSchema = z.object({
  modelId: recordIdSchema,
});
