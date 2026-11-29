import type { z } from 'zod';
import type { catalogRecordMetadataSchema, catalogRecordSchema, catalogRecordStatusUpdateSchema } from '../../schemas/catalog/record.schema';

export type CatalogRecordMetadata = z.infer<typeof catalogRecordMetadataSchema>;
export type CatalogRecord = z.infer<typeof catalogRecordSchema>;
export type CatalogRecordStatusUpdate = z.infer<typeof catalogRecordStatusUpdateSchema>;
