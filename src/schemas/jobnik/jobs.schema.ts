import { z } from 'zod';
import { productIdSchema, productNameSchema } from '../fields/fields.schema';
import { modelIdSchema } from './common.schema';

export const jobDataSchema = z.object({
  modelId: modelIdSchema,
  productId: productIdSchema,
  productName: productNameSchema,
});
