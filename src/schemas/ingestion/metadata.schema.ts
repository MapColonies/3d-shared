import { extendZodWithOpenApi } from '@asteasolutions/zod-to-openapi';
import { z } from 'zod';
import { RecordStatus, RecordType } from '@map-colonies/types';
import { INGESTION_VALIDATIONS, VALIDATION_MESSAGES as MESSAGES } from '../../constants/ingestion';
import { LAYER_3D_PRODUCT_TYPE_LIST } from '../../constants/core';
import { isEpsgCode } from '../../utils/geo';
import { simplifyProductName } from '../../utils/layer';
import { geometrySchema, polygonSchema } from '../core/geo.schema';

extendZodWithOpenApi(z);

const FOOTPRINT_EXAMPLE_BBOX = { west: 10.28, south: 20.6, east: 10.31, north: 20.62 };
const { west, south, east, north } = FOOTPRINT_EXAMPLE_BBOX;
const { maxLength: PRODUCT_NAME_MAX_LENGTH } = INGESTION_VALIDATIONS.productName;
const { maxLength: PRODUCTION_SYSTEM_VERSION_MAX_LENGTH } = INGESTION_VALIDATIONS.productionSystemVersion;

const range = ({ min, max }: { min: number; max: number }): z.ZodNumber =>
  z.number().finite(MESSAGES.number).min(min, `must be between ${min} and ${max}`).max(max, `must be between ${min} and ${max}`);

const dateTimeSchema = z.string().datetime({ offset: true, message: MESSAGES.date });

const textSchema = z.string().trim().min(1, MESSAGES.mandatory);

const listSchema = (minItems: number): z.ZodArray<typeof textSchema> => z.array(textSchema).min(minItems, MESSAGES.list);

interface RecordRanges {
  imagingTimeBeginUTC: string;
  imagingTimeEndUTC: string;
  minResolutionMeter: number;
  maxResolutionMeter: number;
}

export const refineRecordRanges = (record: RecordRanges, ctx: z.RefinementCtx): void => {
  if (record.minResolutionMeter > record.maxResolutionMeter) {
    ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['minResolutionMeter'], message: 'must not be greater than the maximum resolution' });
  }
  if (new Date(record.imagingTimeBeginUTC) > new Date(record.imagingTimeEndUTC)) {
    ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['imagingTimeBeginUTC'], message: 'must not be later than the imaging end date' });
  }
  if (new Date(record.imagingTimeEndUTC) > new Date()) {
    ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['imagingTimeEndUTC'], message: 'must not be in the future' });
  }
};

export const productIdSchema = z
  .string()
  .trim()
  .regex(new RegExp(INGESTION_VALIDATIONS.productId.pattern), MESSAGES.productId)
  .describe('External id of the product')
  .openapi('productId', { example: 'SAMPLE_3D' });

export const productNameSchema = z
  .string()
  .transform(simplifyProductName)
  .pipe(z.string().min(1, MESSAGES.mandatory).max(PRODUCT_NAME_MAX_LENGTH, `must be at most ${PRODUCT_NAME_MAX_LENGTH} characters`))
  .openapi('productName', { example: 'sample', minLength: 1, maxLength: PRODUCT_NAME_MAX_LENGTH, description: 'Name of product' });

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

export const tilesVersionSchema = z
  .string()
  .trim()
  .regex(new RegExp(INGESTION_VALIDATIONS.tilesVersion.pattern), MESSAGES.tilesVersion)
  .describe('3D Tiles version of the model, the asset.version of its tileset.json (1.0 or above)')
  .openapi('tilesVersion', { example: '1.0' });

export const srsIdSchema = textSchema
  .refine(isEpsgCode, MESSAGES.srsId)
  .describe('EPSG code of the reference system')
  .openapi('srsId', { example: '4326' });

export const srsNameSchema = textSchema.describe('Name of the reference system').openapi('srsName', { example: 'WGS84GEO' });

export const regionSchema = listSchema(INGESTION_VALIDATIONS.region.minItems)
  .transform((regions) => [...new Set(regions)])
  .describe('Regions included in the product')
  .openapi('region', { example: ['France'] });

export const classificationSchema = z
  .string()
  .trim()
  .regex(new RegExp(INGESTION_VALIDATIONS.classification.pattern), MESSAGES.classification)
  .describe('Classification of the product, a value between 0 and 100')
  .openapi('classification', { example: '4' });

export const productionSystemSchema = textSchema.describe('Production system').openapi('productionSystem', { example: 'Photomesh' });

export const productionSystemVersionSchema = textSchema
  .max(PRODUCTION_SYSTEM_VERSION_MAX_LENGTH)
  .describe('Version of the production system')
  .openapi('productionSystemVersion', { example: '7.8' });

export const productionTimeUTCSchema = dateTimeSchema
  .describe('Production time (UTC) of the product')
  .openapi('productionTimeUTC', { example: '2025-03-01T00:00:00.000Z' });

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

export const insertDateUTCSchema = dateTimeSchema
  .describe('Date (UTC) the record was added to the catalog')
  .openapi('insertDateUTC', { example: '2025-03-02T00:00:00.000Z' });

export const updateDateUTCSchema = dateTimeSchema
  .describe('Date (UTC) the record was last updated in the catalog')
  .openapi('updateDateUTC', { example: '2025-03-05T00:00:00.000Z' });

export const partFootprintSchema = polygonSchema.describe('Polygon of the part');

export const partIdSchema = z.number().int(MESSAGES.integer).nonnegative(MESSAGES.integer).describe('Id of the part inside the product');

export const citiesSchema = listSchema(INGESTION_VALIDATIONS.cities.minItems).optional().describe('Cities covered by the part');

export const inliersAmtSchema = z.number().finite(MESSAGES.number).optional().describe('Amount of inliers of the part accuracy measurement');

export const accAlgSchema = textSchema.optional().describe('Algorithm of the part accuracy measurement');

export const meanSchema = z.number().finite(MESSAGES.number).optional().describe('Mean of the part accuracy measurement');

export const stdSchema = z.number().finite(MESSAGES.number).optional().describe('Standard deviation of the part accuracy measurement');

export const jobRecordMetadataFields = {
  productType: productTypeSchema,
  productSubType: productSubTypeSchema,
  description: descriptionSchema,
  keywords: keywordsSchema,
  classification: classificationSchema,
  region: regionSchema,
  productId: productIdSchema,
  productName: productNameSchema,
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
  tilesVersion: tilesVersionSchema,
  srsId: srsIdSchema,
  srsName: srsNameSchema,
  productionSystem: productionSystemSchema,
  productionSystemVersion: productionSystemVersionSchema,
  productionTimeUTC: productionTimeUTCSchema,
  producerName: producerNameSchema,
};

export const payloadFields = z.object(jobRecordMetadataFields).pick({
  productType: true,
  productSubType: true,
  description: true,
  keywords: true,
  classification: true,
  region: true,
}).shape;

export const productShapefileFields = z.object(jobRecordMetadataFields).pick({
  footprint: true,
  productId: true,
  productName: true,
  srsId: true,
  srsName: true,
  producerName: true,
  productionSystem: true,
  productionSystemVersion: true,
  productionTimeUTC: true,
  imagingTimeBeginUTC: true,
  imagingTimeEndUTC: true,
  minResolutionMeter: true,
  maxResolutionMeter: true,
  maxAbsoluteAccuracyCEP90: true,
  maxAbsoluteAccuracyLEP90: true,
  maxAbsoluteAccuracySEP90: true,
  maxRelativeAccuracyCEP90: true,
  maxRelativeAccuracyLEP90: true,
  maxRelativeAccuracySEP90: true,
  sensors: true,
}).shape;

export const tilesetFields = z.object(jobRecordMetadataFields).pick({
  tilesVersion: true,
}).shape;

export const partFields = {
  partId: partIdSchema,
  productId: productIdSchema,
  productName: productNameSchema,
  producerName: producerNameSchema,
  productionTimeUTC: productionTimeUTCSchema,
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
  cities: citiesSchema,
  inliersAmt: inliersAmtSchema,
  accAlg: accAlgSchema,
  mean: meanSchema,
  std: stdSchema,
  footprint: partFootprintSchema,
};

export const catalogFields = {
  id: recordIdSchema,
  productVersion: productVersionSchema,
  productStatus: productStatusSchema,
  type: recordTypeSchema,
  links: linksSchema.optional(),
  insertDateUTC: insertDateUTCSchema,
  updateDateUTC: updateDateUTCSchema,
};

export const catalogRecordResponseFields = {
  ...jobRecordMetadataFields,
  ...catalogFields,
};
