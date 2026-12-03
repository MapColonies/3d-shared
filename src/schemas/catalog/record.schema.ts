import { z } from 'zod';
import { refineRecordRanges } from '../fields/fields.schema';
import { catalogRecordResponseFields } from '../fields/groups.schema';

export const catalogRecordResponseSchema = z
  .object(catalogRecordResponseFields)
  .strict()
  .superRefine(refineRecordRanges)
  .openapi('catalogRecordResponse');
