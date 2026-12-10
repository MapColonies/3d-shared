import type { z } from 'zod';
import type { productShapefileRowSchema, shapeMetadataRowSchema } from '../../schemas/ingestion/shapeMetadata.schema';

export type ProductShapefileRow = z.infer<typeof productShapefileRowSchema>;
export type ShapeMetadataRow = z.infer<typeof shapeMetadataRowSchema>;
export interface ShapefileFeature {
  geometry: unknown;
  properties: Record<string, unknown> | null;
}
export type ShapeMetadataResult<T> = { success: true; data: T } | { success: false; errors: string[] };
