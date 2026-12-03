import type { z } from 'zod';
import type { ingestion3DPayloadSchema } from '../../schemas/ingestion/payloads.schema';
import type { shapeMetadataRowSchema } from '../../schemas/ingestion/shapeMetadata.schema';

export type Ingestion3DPayload = z.infer<typeof ingestion3DPayloadSchema>;
export type ShapeMetadataRow = z.infer<typeof shapeMetadataRowSchema>;
export type ShapeMetadataResult<T> = { success: true; data: T } | { success: false; errors: string[] };
