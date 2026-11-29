import { z } from 'zod';
import { INGESTION_VALIDATIONS } from '../../constants/ingestion';
import { isEpsgCode } from '../../utils/epsg';
import { simplifyProductName } from '../../utils/productName';

export const productIdSchema = z
  .string()
  .trim()
  .regex(new RegExp(INGESTION_VALIDATIONS.productId.pattern), { message: INGESTION_VALIDATIONS.productId.description });

export const productNameSchema = z.string().transform(simplifyProductName).pipe(z.string().min(1).max(INGESTION_VALIDATIONS.productName.maxLength));

export const srsIdSchema = z.string().trim().refine(isEpsgCode, { message: 'must be a valid EPSG code' });
