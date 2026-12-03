import { z } from 'zod';
import { payloadFields } from '../core/metadata.schema';

const filePathSchema = z.string().trim().min(1);

export const ingestion3DPayloadSchema = z.object({
  modelPath: filePathSchema,
  productShapefilePath: filePathSchema,
  metadataShapefilePath: filePathSchema,
  ...payloadFields,
});
