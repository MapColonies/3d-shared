import { jobRecordMetadataSchema } from '../jobnik/tasks.schema';
import {
  insertDateSchema,
  linksSchema,
  productStatusSchema,
  productVersionSchema,
  recordIdSchema,
  recordTypeSchema,
  refineRecordRanges,
} from './fields.schema';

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
