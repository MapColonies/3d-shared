import { z } from 'zod';
import { STORAGE_PROVIDERS } from '../../constants/jobnik';
import { catalogRecordMetadataSchema } from '../catalog/record.schema';
import { productIdSchema } from '../core/product.schema';
import { modelIdSchema, relativePathSchema } from './common.schema';

export const validateShapefilesTaskSchema = z.object({
  modelId: modelIdSchema,
  metadataShapefilePath: relativePathSchema,
});

export const extract3tzTaskSchema = z.object({
  archivePath: relativePathSchema,
  tempDir: relativePathSchema,
});

export const planUploadTaskSchema = z.object({
  sourceDir: relativePathSchema,
  s3KeyPrefix: modelIdSchema,
});

export const uploadFilesTaskSchema = planUploadTaskSchema.extend({
  keys: z.array(relativePathSchema).min(1),
});

export const deleteFilesTaskSchema = z.object({
  storageProvider: z.nativeEnum(STORAGE_PROVIDERS),
  paths: z.array(relativePathSchema).min(1),
});

export const insertPartsTaskSchema = z.object({
  modelId: modelIdSchema,
  metadataShapefilePath: relativePathSchema,
});

export const recordMetadataSchema = catalogRecordMetadataSchema
  .omit({ footprint: true, region: true })
  .extend({ productId: productIdSchema })
  .strict()
  .refine((metadata) => metadata.minResolutionMeter <= metadata.maxResolutionMeter, {
    path: ['minResolutionMeter'],
    message: 'must not be greater than maxResolutionMeter',
  })
  .refine((metadata) => new Date(metadata.imagingTimeBeginUTC) <= new Date(metadata.imagingTimeEndUTC), {
    path: ['imagingTimeBeginUTC'],
    message: 'must not be later than imagingTimeEndUTC',
  });

export const insertRecordTaskSchema = z.object({
  modelId: modelIdSchema,
  tilesetFilename: z.string().trim().min(1),
  metadata: recordMetadataSchema,
  footprint: catalogRecordMetadataSchema.shape.footprint,
  region: catalogRecordMetadataSchema.shape.region,
});

export const modelTaskSchema = z.object({
  modelId: modelIdSchema,
});
