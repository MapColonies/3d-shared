import { z } from 'zod';
import { refineRecordRanges, catalogRecordResponseFields } from '../core/metadata.schema';

export const catalogRecordResponseSchema = z
  .object(catalogRecordResponseFields)
  .strict()
  .superRefine(refineRecordRanges)
  .openapi('catalogRecordResponse');
