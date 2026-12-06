import { z } from 'zod';

const LONGITUDE_LIMIT = 180;
const LATITUDE_LIMIT = 90;
const MIN_RING_POSITIONS = 4;

export const longitudeSchema = z.number().min(-LONGITUDE_LIMIT).max(LONGITUDE_LIMIT);

export const latitudeSchema = z.number().min(-LATITUDE_LIMIT).max(LATITUDE_LIMIT);

export const positionSchema = z.union([z.tuple([longitudeSchema, latitudeSchema]), z.tuple([longitudeSchema, latitudeSchema, z.number()])]);

export const linearRingSchema = z
  .array(positionSchema)
  .min(MIN_RING_POSITIONS)
  .refine((ring) => ring.every((position) => position.length === ring[0]?.length), { message: 'ring positions must be all 2D or all 3D' });

export const bboxSchema = z.tuple([longitudeSchema, latitudeSchema, longitudeSchema, latitudeSchema]);

export const polygonSchema = z.object({
  type: z.literal('Polygon'),
  coordinates: z.array(linearRingSchema),
});

export const multiPolygonSchema = z.object({
  type: z.literal('MultiPolygon'),
  coordinates: z.array(z.array(linearRingSchema)),
});

export const geometrySchema = z.union([polygonSchema, multiPolygonSchema]);
