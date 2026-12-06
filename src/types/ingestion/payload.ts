import type { z } from 'zod';
import type { ingestion3DPayloadSchema } from '../../schemas/ingestion/payload.schema';

export type Ingestion3DPayload = z.infer<typeof ingestion3DPayloadSchema>;
