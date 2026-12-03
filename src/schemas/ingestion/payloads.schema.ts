import { z } from 'zod';
import { payloadFields } from '../fields/groups.schema';

const filePathSchema = z.string().trim().min(1);

export const ingestion3DPayloadSchema = z.object({
  modelPath: filePathSchema,
  productShapefilePath: filePathSchema,
  metadataShapefilePath: filePathSchema,
  ...payloadFields,
});
