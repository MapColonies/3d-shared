import { z } from 'zod';
import { productIdSchema, productNameSchema, recordIdSchema } from '../ingestion/metadata.schema';

export const jobDataSchema = z.object({
  recordId: recordIdSchema,
  productId: productIdSchema,
  productName: productNameSchema,
});

export const emptyDataSchema = z.object({}).strict();
