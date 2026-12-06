import { z } from 'zod';
import { INGESTION_VALIDATIONS } from '../../constants/ingestion';
import { VALIDATION_MESSAGES } from '../../constants/ingestion/messages';
import { isEpsgCode } from '../../utils/geo.utils';
import { simplifyProductName } from '../../utils/layer.utils';

const { maxLength: PRODUCT_NAME_MAX_LENGTH } = INGESTION_VALIDATIONS.productName;

export const productIdSchema = z.string().trim().regex(new RegExp(INGESTION_VALIDATIONS.productId.pattern), VALIDATION_MESSAGES.productId);

export const productNameSchema = z
  .string()
  .transform(simplifyProductName)
  .pipe(z.string().min(1, VALIDATION_MESSAGES.mandatory).max(PRODUCT_NAME_MAX_LENGTH, `must be at most ${PRODUCT_NAME_MAX_LENGTH} characters`));

export const srsIdSchema = z.string().trim().min(1, VALIDATION_MESSAGES.mandatory).refine(isEpsgCode, VALIDATION_MESSAGES.srsId);

export const classificationSchema = z.string().trim().regex(new RegExp(INGESTION_VALIDATIONS.classification.pattern));
