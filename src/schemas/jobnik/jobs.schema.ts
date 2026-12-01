import { z } from 'zod';
import { productIdSchema, productNameSchema } from '../core/product.schema';
import {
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
  regionSchema,
  sensorsSchema,
} from '../catalog/record.schema';
import { modelIdSchema } from './common.schema';

export const jobDataSchema = z.object({
  modelId: modelIdSchema,
  productId: productIdSchema,
  productName: productNameSchema,
});

export const partsSummarySchema = z
  .object({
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
    countries: regionSchema,
  })
  .strict();

export const ingestionJobUserMetadataSchema = z.object({
  partsSummary: partsSummarySchema.optional(),
});
