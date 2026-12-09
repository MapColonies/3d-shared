import type { z } from 'zod';
import type { shapeMetadataRowSchema } from '../../schemas/ingestion/shapeMetadata.schema';

export type ShapeMetadataRow = z.infer<typeof shapeMetadataRowSchema>;
export type ShapeMetadataResult<T> = { success: true; data: T } | { success: false; errors: string[] };
