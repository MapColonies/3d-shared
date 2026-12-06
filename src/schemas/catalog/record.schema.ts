import { jobRecordMetadataSchema } from '../ingestion/task.schema';
import {
  insertDateSchema,
  linksSchema,
  productStatusSchema,
  productVersionSchema,
  recordIdSchema,
  recordTypeSchema,
  refineRecordRanges,
} from '../ingestion/metadata.schema';

export const catalogRecordResponseSchema = jobRecordMetadataSchema
  .innerType()
  .extend({
    id: recordIdSchema,
    productVersion: productVersionSchema,
    productStatus: productStatusSchema,
    type: recordTypeSchema,
    links: linksSchema.optional(),
    insertDate: insertDateSchema,
  })
  .strict()
  .superRefine(refineRecordRanges)
  .openapi('catalogRecordResponse');
