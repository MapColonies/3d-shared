import { z } from 'zod';
import { productIdSchema, productNameSchema, recordIdSchema } from '../ingestion/metadata.schema';

export const jobDataSchema = z.object({
  modelId: recordIdSchema,
  productId: productIdSchema,
  productName: productNameSchema,
});
