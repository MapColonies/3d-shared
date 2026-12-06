import { z } from 'zod';
import { productIdSchema, productNameSchema } from './product.schema';

export const modelIdSchema = z.string().uuid();

export const jobDataSchema = z.object({
  modelId: modelIdSchema,
  productId: productIdSchema,
  productName: productNameSchema,
});
