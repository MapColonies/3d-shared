import { extendZodWithOpenApi } from '@asteasolutions/zod-to-openapi';
import { z } from 'zod';
import { RecordStatus, RecordType } from '@map-colonies/types';
import { LAYER_3D_PRODUCT_TYPE_LIST } from '../../constants/core';
import { INGESTION_VALIDATIONS } from '../../constants/ingestion';
import { VALIDATION_MESSAGES as MESSAGES } from '../../constants/ingestion/messages';
import { isEpsgCode } from '../../utils/epsg';
import { simplifyProductName } from '../../utils/productName';
import { geometrySchema } from '../core/geo.schema';

extendZodWithOpenApi(z);

const PRODUCTION_SYSTEM_VERSION_MAX_LENGTH = 20;
const DESCRIPTION_MAX_LENGTH = 500;
const FOOTPRINT_EXAMPLE_BBOX = { west: 10.28, south: 20.6, east: 10.31, north: 20.62 };
const { west, south, east, north } = FOOTPRINT_EXAMPLE_BBOX;
const { maxLength: PRODUCT_NAME_MAX_LENGTH } = INGESTION_VALIDATIONS.productName;

const range = ({ min, max }: { min: number; max: number }): z.ZodNumber =>
  z.number().finite(MESSAGES.number).min(min, `must be between ${min} and ${max}`).max(max, `must be between ${min} and ${max}`);

const dateTimeSchema = z.string().datetime({ offset: true });

const textSchema = z.string().trim().min(1, MESSAGES.mandatory);

const listSchema = (minItems: number): z.ZodArray<typeof textSchema> => z.array(textSchema).min(minItems, MESSAGES.list);

const productIdRule = z.string().trim().regex(new RegExp(INGESTION_VALIDATIONS.productId.pattern), MESSAGES.productId);

const productNameRule = z
  .string()
  .transform(simplifyProductName)
  .pipe(z.string().min(1, MESSAGES.mandatory).max(PRODUCT_NAME_MAX_LENGTH, `must be at most ${PRODUCT_NAME_MAX_LENGTH} characters`));

const srsIdRule = textSchema.refine(isEpsgCode, MESSAGES.srsId);

const classificationRule = z.string().trim().regex(new RegExp(INGESTION_VALIDATIONS.classification.pattern));

interface RecordRanges {
  imagingTimeBeginUTC: string;
  imagingTimeEndUTC: string;
  minResolutionMeter: number;
  maxResolutionMeter: number;
}

export const refineRecordRanges = (record: RecordRanges, ctx: z.RefinementCtx): void => {
  if (record.minResolutionMeter > record.maxResolutionMeter) {
    ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['minResolutionMeter'], message: 'must not be greater than maxResolutionMeter' });
  }
  if (new Date(record.imagingTimeBeginUTC) > new Date(record.imagingTimeEndUTC)) {
    ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['imagingTimeBeginUTC'], message: 'must not be later than imagingTimeEndUTC' });
  }
};

export const productIdSchema = productIdRule.describe('External id of the product').openapi('productId', { example: 'SAMPLE_3D' });

export const productNameSchema = productNameRule.openapi('productName', {
  example: 'sample',
  minLength: 1,
  maxLength: INGESTION_VALIDATIONS.productName.maxLength,
  description: 'Name of product',
});

export const productTypeSchema = z
  .enum(LAYER_3D_PRODUCT_TYPE_LIST as [string, ...string[]])
  .describe('Type of 3D product')
  .openapi('productType', { example: '3DPhotoRealistic' });

export const productSubTypeSchema = z
  .string()
  .nullish()
  .describe('Sub-type of the product within the product type')
  .openapi('productSubType', { example: 'Buildings' });

export const descriptionSchema = z
  .string()
  .max(DESCRIPTION_MAX_LENGTH)
  .nullish()
  .describe('Description and comments')
  .openapi('description', { example: 'Sample city center model' });

export const imagingTimeBeginUTCSchema = dateTimeSchema
  .describe('Oldest imaging date of the parts')
  .openapi('imagingTimeBeginUTC', { example: '2025-01-01T00:00:00.000Z' });

export const imagingTimeEndUTCSchema = dateTimeSchema
  .describe('Newest imaging date of the parts')
  .openapi('imagingTimeEndUTC', { example: '2025-02-01T00:00:00.000Z' });

export const minResolutionMeterSchema = range(INGESTION_VALIDATIONS.resolutionMeter)
  .describe('Minimum resolution in meters')
  .openapi('minResolutionMeter', { example: 0.5 });

export const maxResolutionMeterSchema = range(INGESTION_VALIDATIONS.resolutionMeter)
  .describe('Maximum resolution in meters')
  .openapi('maxResolutionMeter', { example: 2 });

export const maxAbsoluteAccuracyCEP90Schema = range(INGESTION_VALIDATIONS.accuracy)
  .describe('Maximum absolute CEP90 horizontal accuracy')
  .openapi('maxAbsoluteAccuracyCEP90', { example: 3 });

export const maxAbsoluteAccuracyLEP90Schema = range(INGESTION_VALIDATIONS.accuracy)
  .describe('Maximum absolute LEP90 vertical accuracy')
  .openapi('maxAbsoluteAccuracyLEP90', { example: 4 });

export const maxAbsoluteAccuracySEP90Schema = range(INGESTION_VALIDATIONS.absoluteAccuracySep90)
  .nullish()
  .describe('Maximum absolute SEP90 spherical accuracy')
  .openapi('maxAbsoluteAccuracySEP90', { example: 5 });

export const maxRelativeAccuracyCEP90Schema = range(INGESTION_VALIDATIONS.accuracy)
  .nullish()
  .describe('Maximum relative CEP90 horizontal accuracy')
  .openapi('maxRelativeAccuracyCEP90', { example: 1 });

export const maxRelativeAccuracyLEP90Schema = range(INGESTION_VALIDATIONS.accuracy)
  .nullish()
  .describe('Maximum relative LEP90 vertical accuracy')
  .openapi('maxRelativeAccuracyLEP90', { example: 1.5 });

export const maxRelativeAccuracySEP90Schema = range(INGESTION_VALIDATIONS.relativeAccuracySep90)
  .nullish()
  .describe('Maximum relative SEP90 spherical accuracy')
  .openapi('maxRelativeAccuracySEP90', { example: 2 });

export const sensorsSchema = listSchema(INGESTION_VALIDATIONS.sensors.minItems)
  .describe('Sensors used for the product')
  .openapi('sensors', { example: ['UAV', 'OTHER'] });

export const footprintSchema = geometrySchema.describe('Geographic demarcation of the product').openapi('footprint', {
  example: {
    type: 'Polygon',
    coordinates: [
      [
        [west, south],
        [east, south],
        [east, north],
        [west, north],
        [west, south],
      ],
    ],
  },
});

export const srsIdSchema = srsIdRule.describe('EPSG code of the reference system').openapi('srsId', { example: '4326' });

export const srsNameSchema = textSchema.describe('Name of the reference system').openapi('srsName', { example: 'WGS84GEO' });

export const regionSchema = listSchema(INGESTION_VALIDATIONS.region.minItems)
  .transform((regions) => [...new Set(regions)])
  .describe('Regions included in the product')
  .openapi('region', { example: ['France'] });

export const classificationSchema = classificationRule
  .describe('Classification of the product')
  .openapi('classification', { example: 'Unclassified' });

export const productionSystemSchema = textSchema.describe('Production system').openapi('productionSystem', { example: 'Photomesh' });

export const productionSystemVersionSchema = textSchema
  .max(PRODUCTION_SYSTEM_VERSION_MAX_LENGTH)
  .describe('Version of the production system')
  .openapi('productionSystemVersion', { example: '7.8' });

export const productionDateSchema = dateTimeSchema
  .describe('Production date of the product')
  .openapi('productionDate', { example: '2025-03-01T00:00:00.000Z' });

export const keywordsSchema = z.string().nullish().describe('Keywords of the product').openapi('keywords', { example: 'sample, city' });

export const producerNameSchema = textSchema.describe('Name of the producer (product owner)').openapi('producerName', { example: 'ACME' });

export const recordIdSchema = z
  .string()
  .uuid()
  .describe('Unique internal id of the catalog record, generated by the backend')
  .openapi('id', { example: '0b2f7f8e-4c8e-4f7c-9a52-6a1f3c2d9e10' });

export const productVersionSchema = z
  .number()
  .int()
  .min(1)
  .describe('Version of the product, auto-incremented upon update')
  .openapi('productVersion', { example: 1 });

export const productStatusSchema = z
  .nativeEnum(RecordStatus)
  .describe('Lifecycle status of the record')
  .openapi('productStatus', { example: RecordStatus.UNPUBLISHED });

export const recordTypeSchema = z.literal(RecordType.RECORD_3D).describe('Type of the record').openapi('type', { example: RecordType.RECORD_3D });

export const linkSchema = z
  .object({
    name: z.string().nullish(),
    description: z.string().nullish(),
    protocol: z.string().min(1),
    url: z.string().url(),
  })
  .openapi('link', { example: { name: 'tileset', protocol: '3D_LAYER', url: 'https://nginx-s3/0b2f7f8e-4c8e-4f7c-9a52-6a1f3c2d9e10/tileset.json' } });

export const linksSchema = z
  .array(linkSchema)
  .describe('Available links of the product')
  .openapi('links', {
    example: [{ name: 'tileset', protocol: '3D_LAYER', url: 'https://nginx-s3/0b2f7f8e-4c8e-4f7c-9a52-6a1f3c2d9e10/tileset.json' }],
  });

export const insertDateSchema = dateTimeSchema
  .describe('Date (UTC) the record was added to the catalog')
  .openapi('insertDate', { example: '2025-03-02T00:00:00.000Z' });
