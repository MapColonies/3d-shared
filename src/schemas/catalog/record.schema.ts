import { extendZodWithOpenApi } from '@asteasolutions/zod-to-openapi';
import { z } from 'zod';
import { INGESTION_VALIDATIONS } from '../../constants/ingestion';
import { LAYER_3D_PRODUCT_TYPE_LIST } from '../../constants/core';
import { geometrySchema } from '../core/geo.schema';
import { productIdSchema as productIdRule, productNameSchema as productNameRule, srsIdSchema as srsIdRule } from '../core/product.schema';

extendZodWithOpenApi(z);

const PRODUCTION_SYSTEM_VERSION_MAX_LENGTH = 20;
const DESCRIPTION_MAX_LENGTH = 500;

const range = ({ min, max }: { min: number; max: number }): z.ZodNumber => z.number().min(min).max(max);

const dateTimeSchema = z.string().datetime({ offset: true });

const textSchema = z.string().trim().min(1);

export const productIdSchema = productIdRule.describe('External id of the product').openapi('productId');

export const productNameSchema = productNameRule.openapi('productName', {
  minLength: 1,
  maxLength: INGESTION_VALIDATIONS.productName.maxLength,
  description: 'Name of product',
});

export const productTypeSchema = z
  .enum(LAYER_3D_PRODUCT_TYPE_LIST as [string, ...string[]])
  .describe('Type of 3D product')
  .openapi('productType');

export const productSubTypeSchema = z.string().nullish().describe('Sub-type of the product within the product type').openapi('productSubType');

export const descriptionSchema = z.string().max(DESCRIPTION_MAX_LENGTH).nullish().describe('Description and comments').openapi('description');

export const imagingTimeBeginUTCSchema = dateTimeSchema.describe('Oldest imaging date of the parts').openapi('imagingTimeBeginUTC');

export const imagingTimeEndUTCSchema = dateTimeSchema.describe('Newest imaging date of the parts').openapi('imagingTimeEndUTC');

export const minResolutionMeterSchema = range(INGESTION_VALIDATIONS.resolutionMeter)
  .describe('Minimum resolution in meters')
  .openapi('minResolutionMeter');

export const maxResolutionMeterSchema = range(INGESTION_VALIDATIONS.resolutionMeter)
  .describe('Maximum resolution in meters')
  .openapi('maxResolutionMeter');

export const maxAbsoluteAccuracyCEP90Schema = range(INGESTION_VALIDATIONS.accuracy)
  .describe('Maximum absolute CEP90 horizontal accuracy')
  .openapi('maxAbsoluteAccuracyCEP90');

export const maxAbsoluteAccuracyLEP90Schema = range(INGESTION_VALIDATIONS.accuracy)
  .describe('Maximum absolute LEP90 vertical accuracy')
  .openapi('maxAbsoluteAccuracyLEP90');

export const maxAbsoluteAccuracySEP90Schema = range(INGESTION_VALIDATIONS.absoluteAccuracySep90)
  .nullish()
  .describe('Maximum absolute SEP90 spherical accuracy')
  .openapi('maxAbsoluteAccuracySEP90');

export const maxRelativeAccuracyCEP90Schema = range(INGESTION_VALIDATIONS.accuracy)
  .nullish()
  .describe('Maximum relative CEP90 horizontal accuracy')
  .openapi('maxRelativeAccuracyCEP90');

export const maxRelativeAccuracyLEP90Schema = range(INGESTION_VALIDATIONS.accuracy)
  .nullish()
  .describe('Maximum relative LEP90 vertical accuracy')
  .openapi('maxRelativeAccuracyLEP90');

export const maxRelativeAccuracySEP90Schema = range(INGESTION_VALIDATIONS.relativeAccuracySep90)
  .nullish()
  .describe('Maximum relative SEP90 spherical accuracy')
  .openapi('maxRelativeAccuracySEP90');

export const sensorsSchema = z
  .array(textSchema)
  .min(INGESTION_VALIDATIONS.sensors.minItems)
  .describe('Sensors used for the product')
  .openapi('sensors');

export const footprintSchema = geometrySchema.describe('Geographic demarcation of the product').openapi('footprint');

export const srsIdSchema = srsIdRule.describe('EPSG code of the reference system').openapi('srsId');

export const srsNameSchema = textSchema.describe('Name of the reference system').openapi('srsName');

export const regionSchema = z
  .array(textSchema)
  .min(INGESTION_VALIDATIONS.region.minItems)
  .describe('Regions included in the product')
  .openapi('region');

export const classificationSchema = z
  .string()
  .regex(new RegExp(INGESTION_VALIDATIONS.classification.pattern))
  .describe('Classification of the product')
  .openapi('classification');

export const productionSystemSchema = textSchema.describe('Production system').openapi('productionSystem');

export const productionSystemVersionSchema = textSchema
  .max(PRODUCTION_SYSTEM_VERSION_MAX_LENGTH)
  .describe('Version of the production system')
  .openapi('productionSystemVersion');

export const productionDateSchema = dateTimeSchema.describe('Production date of the product').openapi('productionDate');

export const producerNameSchema = textSchema.describe('Name of the producer (product owner)').openapi('producerName');

export const keywordsSchema = z.string().nullish().describe('Keywords of the product').openapi('keywords');

export const catalogRecordMetadataSchema = z
  .object({
    productName: productNameSchema,
    productType: productTypeSchema,
    productSubType: productSubTypeSchema,
    description: descriptionSchema,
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
    region: regionSchema,
    classification: classificationSchema,
    productionSystem: productionSystemSchema,
    productionSystemVersion: productionSystemVersionSchema,
    productionDate: productionDateSchema,
    producerName: producerNameSchema,
    keywords: keywordsSchema,
  })
  .strict()
  .openapi('catalogRecordMetadata');
