import type { z } from 'zod';
import type { catalogRecordMetadataSchema, catalogRecordResponseSchema } from '../../schemas/catalog/record.schema';

export type CatalogRecordMetadata = z.infer<typeof catalogRecordMetadataSchema>;
export type CatalogRecordResponse = z.infer<typeof catalogRecordResponseSchema>;
