import { ingestion3DPayloadSchema } from '../ingestion/payloads.schema';
import {
  footprintSchema,
  imagingTimeBeginUTCSchema,
  imagingTimeEndUTCSchema,
  insertDateSchema,
  linksSchema,
  maxAbsoluteAccuracyCEP90Schema,
  maxAbsoluteAccuracyLEP90Schema,
  maxAbsoluteAccuracySEP90Schema,
  maxRelativeAccuracyCEP90Schema,
  maxRelativeAccuracyLEP90Schema,
  maxRelativeAccuracySEP90Schema,
  maxResolutionMeterSchema,
  minResolutionMeterSchema,
  producerNameSchema,
  productIdSchema,
  productionDateSchema,
  productionSystemSchema,
  productionSystemVersionSchema,
  productNameSchema,
  productStatusSchema,
  productVersionSchema,
  recordIdSchema,
  recordTypeSchema,
  refineRecordRanges,
  sensorsSchema,
  srsIdSchema,
  srsNameSchema,
} from './fields.schema';

const userMetadataSchema = ingestion3DPayloadSchema.omit({ modelPath: true, productShapefilePath: true, metadataShapefilePath: true });

const metadataSchema = userMetadataSchema
  .extend({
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
    srsId: srsIdSchema,
    srsName: srsNameSchema,
    productionSystem: productionSystemSchema,
    productionSystemVersion: productionSystemVersionSchema,
    productionDate: productionDateSchema,
    producerName: producerNameSchema,
  })
  .strict();

const responseSchema = metadataSchema
  .extend({
    id: recordIdSchema,
    productId: productIdSchema,
    productVersion: productVersionSchema,
    productStatus: productStatusSchema,
    type: recordTypeSchema,
    links: linksSchema.optional(),
    insertDate: insertDateSchema,
  })
  .strict();

export const catalogRecordMetadataSchema = metadataSchema.superRefine(refineRecordRanges).openapi('catalogRecordMetadata');

export const catalogRecordResponseSchema = responseSchema.superRefine(refineRecordRanges).openapi('catalogRecordResponse');
