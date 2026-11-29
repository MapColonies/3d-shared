import type { z } from 'zod';
import type { catalogRecordMetadataSchema } from '../../schemas/catalog/record.schema';

export type CatalogRecordMetadata = z.infer<typeof catalogRecordMetadataSchema>;
