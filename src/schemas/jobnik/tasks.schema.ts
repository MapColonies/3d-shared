import { z } from 'zod';
import { STORAGE_PROVIDERS } from '../../constants/jobnik';
import { footprintSchema, productIdSchema, productVersionSchema, recordIdSchema, refineRecordRanges, regionSchema } from '../catalog/fields.schema';
import { catalogRecordMetadataSchema } from '../catalog/record.schema';
import { relativePathSchema } from './common.schema';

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

export const deleteFilesTaskSchema = z.object({
  storageProvider: z.nativeEnum(STORAGE_PROVIDERS),
  paths: z.array(relativePathSchema).min(1),
});

export const partsKeySchema = z.object({
  productId: productIdSchema,
  productVersion: productVersionSchema,
});

export const insertPartsTaskSchema = partsKeySchema.extend({
  metadataShapefilePath: relativePathSchema,
});

export const deletePartsTaskSchema = partsKeySchema;

export const recordMetadataSchema = catalogRecordMetadataSchema
  .innerType()
  .omit({ footprint: true, region: true })
  .extend({ productId: productIdSchema })
  .superRefine(refineRecordRanges);

export const insertRecordTaskSchema = z.object({
  recordId: recordIdSchema,
  tilesetFilename: z.string().trim().min(1),
  metadata: recordMetadataSchema,
  footprint: footprintSchema,
  region: regionSchema,
});

export const recordTaskSchema = z.object({
  recordId: recordIdSchema,
});
