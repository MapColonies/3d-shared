import { extendZodWithOpenApi } from '@asteasolutions/zod-to-openapi';
import { z } from 'zod';
import { RecordStatus, RecordType } from '@map-colonies/types';
import { INGESTION_VALIDATIONS } from '../../constants/ingestion';
import { LAYER_3D_PRODUCT_TYPE_LIST } from '../../constants/core';
import { geometrySchema } from '../core/geo.schema';
import {
  classificationSchema as classificationRule,
  productIdSchema as productIdRule,
  productNameSchema as productNameRule,
  srsIdSchema as srsIdRule,
} from '../core/product.schema';

extendZodWithOpenApi(z);

const PRODUCTION_SYSTEM_VERSION_MAX_LENGTH = 20;
const DESCRIPTION_MAX_LENGTH = 500;
const FOOTPRINT_EXAMPLE_BBOX = { west: 35.28, south: 32.6, east: 35.31, north: 32.62 };
const { west, south, east, north } = FOOTPRINT_EXAMPLE_BBOX;

const range = ({ min, max }: { min: number; max: number }): z.ZodNumber => z.number().min(min).max(max);

const dateTimeSchema = z.string().datetime({ offset: true });

const textSchema = z.string().trim().min(1);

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

export const productIdSchema = productIdRule.describe('External id of the product').openapi('productId', { example: 'AFULA_3D' });

export const productNameSchema = productNameRule.openapi('productName', {
  example: 'afula',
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
  .openapi('description', { example: 'Afula city center model' });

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

export const maxAbsoluteAccuracySEP90Schema = range(INGESTION_VALIDATIONS.accuracy)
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

export const maxRelativeAccuracySEP90Schema = range(INGESTION_VALIDATIONS.accuracy)
  .nullish()
  .describe('Maximum relative SEP90 spherical accuracy')
  .openapi('maxRelativeAccuracySEP90', { example: 2 });

export const sensorsSchema = z
  .array(textSchema)
  .min(INGESTION_VALIDATIONS.sensors.minItems)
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

export const regionSchema = z
  .array(textSchema)
  .min(INGESTION_VALIDATIONS.region.minItems)
  .describe('Regions included in the product')
  .openapi('region', { example: ['Israel'] });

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

export const keywordsSchema = z.string().nullish().describe('Keywords of the product').openapi('keywords', { example: 'afula, city' });

export const producerNameSchema = textSchema.describe('Name of the producer (product owner)').openapi('producerName', { example: 'IDFMU' });

export const catalogRecordMetadataFieldsSchema = z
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
  .strict();

export const catalogRecordMetadataSchema = catalogRecordMetadataFieldsSchema.superRefine(refineRecordRanges).openapi('catalogRecordMetadata');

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

export const catalogRecordResponseFieldsSchema = z
  .object({
    id: recordIdSchema,
    productId: productIdSchema,
    productVersion: productVersionSchema,
    ...catalogRecordMetadataFieldsSchema.shape,
    productStatus: productStatusSchema,
    type: recordTypeSchema,
    links: linksSchema.optional(),
    insertDate: insertDateSchema,
  })
  .strict();

export const catalogRecordResponseSchema = catalogRecordResponseFieldsSchema.superRefine(refineRecordRanges).openapi('catalogRecordResponse');
