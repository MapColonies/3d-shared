import type { z } from 'zod';
import type { catalogRecordMetadataSchema, catalogRecordSchema } from '../../schemas/catalog/record.schema';

export type CatalogRecordMetadata = z.infer<typeof catalogRecordMetadataSchema>;
export type CatalogRecord = z.infer<typeof catalogRecordSchema>;
