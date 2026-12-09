import { jobRecordMetadataSchema } from '../ingestion/task.schema';
import {
  insertDateUTCSchema,
  linksSchema,
  productStatusSchema,
  productVersionSchema,
  recordIdSchema,
  recordTypeSchema,
  refineRecordRanges,
  updateDateUTCSchema,
} from '../ingestion/metadata.schema';

export const catalogRecordResponseSchema = jobRecordMetadataSchema
  .innerType()
  .extend({
    id: recordIdSchema,
    productVersion: productVersionSchema,
    productStatus: productStatusSchema,
    type: recordTypeSchema,
    links: linksSchema.optional(),
    insertDateUTC: insertDateUTCSchema,
    updateDateUTC: updateDateUTCSchema,
  })
  .strict()
  .superRefine(refineRecordRanges)
  .openapi('catalogRecordResponse');
