import {
  classificationSchema,
  descriptionSchema,
  footprintSchema,
  imagingTimeBeginUTCSchema,
  imagingTimeEndUTCSchema,
  insertDateSchema,
  keywordsSchema,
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
  productSubTypeSchema,
  productTypeSchema,
  productVersionSchema,
  recordIdSchema,
  recordTypeSchema,
  regionSchema,
  sensorsSchema,
  srsIdSchema,
  srsNameSchema,
} from './fields.schema';

export const payloadFields = {
  productType: productTypeSchema,
  productSubType: productSubTypeSchema,
  description: descriptionSchema,
  keywords: keywordsSchema,
  classification: classificationSchema,
  region: regionSchema,
};

export const productShapefileFields = {
  footprint: footprintSchema,
};

export const metadataShapefileProductFields = {
  productId: productIdSchema,
  productName: productNameSchema,
  srsId: srsIdSchema,
  srsName: srsNameSchema,
  producerName: producerNameSchema,
  productionSystem: productionSystemSchema,
  productionSystemVersion: productionSystemVersionSchema,
  productionDate: productionDateSchema,
  maxAbsoluteAccuracyCEP90: maxAbsoluteAccuracyCEP90Schema,
};

export const metadataShapefilePartsFields = {
  imagingTimeBeginUTC: imagingTimeBeginUTCSchema,
  imagingTimeEndUTC: imagingTimeEndUTCSchema,
  minResolutionMeter: minResolutionMeterSchema,
  maxResolutionMeter: maxResolutionMeterSchema,
  maxAbsoluteAccuracyLEP90: maxAbsoluteAccuracyLEP90Schema,
  maxAbsoluteAccuracySEP90: maxAbsoluteAccuracySEP90Schema,
  maxRelativeAccuracyCEP90: maxRelativeAccuracyCEP90Schema,
  maxRelativeAccuracyLEP90: maxRelativeAccuracyLEP90Schema,
  maxRelativeAccuracySEP90: maxRelativeAccuracySEP90Schema,
  sensors: sensorsSchema,
};

export const catalogFields = {
  id: recordIdSchema,
  productVersion: productVersionSchema,
  productStatus: productStatusSchema,
  type: recordTypeSchema,
  links: linksSchema.optional(),
  insertDate: insertDateSchema,
};

export const jobRecordMetadataFields = {
  ...payloadFields,
  ...productShapefileFields,
  ...metadataShapefileProductFields,
  ...metadataShapefilePartsFields,
};

export const catalogRecordResponseFields = {
  ...jobRecordMetadataFields,
  ...catalogFields,
};
