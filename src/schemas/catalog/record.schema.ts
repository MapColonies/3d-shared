import { z } from 'zod';
import { refineRecordRanges, catalogRecordResponseFields } from '../ingestion/metadata.schema';

export const catalogRecordResponseSchema = z
  .object(catalogRecordResponseFields)
  .strict()
  .superRefine(refineRecordRanges)
  .openapi('catalogRecordResponse');
