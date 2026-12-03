import type { z } from 'zod';
import type { catalogRecordResponseSchema } from '../../schemas/catalog/record.schema';

export type CatalogRecordResponse = z.infer<typeof catalogRecordResponseSchema>;
