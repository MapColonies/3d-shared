import { z } from 'zod';
import { STORAGE_PROVIDERS } from '../../constants/jobnik';
import {
  footprintSchema,
  imagingTimeBeginUTCSchema,
  imagingTimeEndUTCSchema,
  maxAbsoluteAccuracyCEP90Schema,
  maxAbsoluteAccuracyLEP90Schema,
  maxAbsoluteAccuracySEP90Schema,
  maxRelativeAccuracyCEP90Schema,
  maxRelativeAccuracyLEP90Schema,
  maxRelativeAccuracySEP90Schema,
  maxResolutionMeterSchema,
  minResolutionMeterSchema,
  producerNameSchema,
  productIdSchema,
  productionDateSchema,
  productionSystemSchema,
  productionSystemVersionSchema,
  productNameSchema,
  productVersionSchema,
  recordIdSchema,
  refineRecordRanges,
  sensorsSchema,
  srsIdSchema,
  srsNameSchema,
} from '../catalog/fields.schema';
import { ingestion3DPayloadSchema } from '../ingestion/payloads.schema';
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

export const jobRecordMetadataSchema = ingestion3DPayloadSchema
  .omit({ modelPath: true, productShapefilePath: true, metadataShapefilePath: true })
  .extend({
    productId: productIdSchema,
    productName: productNameSchema,
    imagingTimeBeginUTC: imagingTimeBeginUTCSchema,
    imagingTimeEndUTC: imagingTimeEndUTCSchema,
    minResolutionMeter: minResolutionMeterSchema,
    maxResolutionMeter: maxResolutionMeterSchema,
    maxAbsoluteAccuracyCEP90: maxAbsoluteAccuracyCEP90Schema,
    maxAbsoluteAccuracyLEP90: maxAbsoluteAccuracyLEP90Schema,
    maxAbsoluteAccuracySEP90: maxAbsoluteAccuracySEP90Schema,
    maxRelativeAccuracyCEP90: maxRelativeAccuracyCEP90Schema,
    maxRelativeAccuracyLEP90: maxRelativeAccuracyLEP90Schema,
    maxRelativeAccuracySEP90: maxRelativeAccuracySEP90Schema,
    sensors: sensorsSchema,
    footprint: footprintSchema,
    srsId: srsIdSchema,
    srsName: srsNameSchema,
    productionSystem: productionSystemSchema,
    productionSystemVersion: productionSystemVersionSchema,
    productionDate: productionDateSchema,
    producerName: producerNameSchema,
  })
  .strict()
  .superRefine(refineRecordRanges);

export const insertRecordTaskSchema = z.object({
  recordId: recordIdSchema,
  tilesetFilename: z.string().trim().min(1),
  metadata: jobRecordMetadataSchema,
});

export const recordTaskSchema = z.object({
  recordId: recordIdSchema,
});
