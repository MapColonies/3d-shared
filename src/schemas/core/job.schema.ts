import { z } from 'zod';
import { jobRecordMetadataFields, productIdSchema, productNameSchema, recordIdSchema, refineRecordRanges } from '../ingestion/metadata.schema';

export const jobDataSchema = z.object({
  recordId: recordIdSchema,
  productId: productIdSchema,
  productName: productNameSchema,
});

export const jobRecordMetadataSchema = z.object(jobRecordMetadataFields).strict().superRefine(refineRecordRanges);

export const ingestionJobDataSchema = jobDataSchema.extend({
  metadata: jobRecordMetadataSchema,
});

export const emptyDataSchema = z.object({}).strict();
