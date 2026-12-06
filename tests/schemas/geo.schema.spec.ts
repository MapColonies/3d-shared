import { describe, it, expect } from 'vitest';
import { bboxSchema, polygonSchema, multiPolygonSchema, geometrySchema } from '../../src/schemas/core/geo.schema';

const ring2D = [
  [10.45, 20.48],
  [10.46, 20.48],
  [10.46, 20.49],
  [10.45, 20.48],
];

const ring3D = [
  [11.0, 21.0, 5],
  [11.1, 21.0, 6],
  [11.1, 21.1, 7],
  [11.0, 21.0, 5],
];

const mixedRing = [
  [10.45, 20.48],
  [10.46, 20.48],
  [10.46, 20.49, 7],
  [10.45, 20.48],
];

describe('geo.schema', () => {
  describe('polygonSchema', () => {
    it('should accept a 2D polygon ring', () => {
      const polygon = {
        type: 'Polygon',
        coordinates: [
          [
            [10.45, 20.48],
            [10.46, 20.48],
            [10.46, 20.49],
            [10.45, 20.48],
          ],
        ],
      };

      expect(polygonSchema.safeParse(polygon).success).toBe(true);
    });

    it('should accept a 3D polygon ring (coordinates with height)', () => {
      const polygon = {
        type: 'Polygon',
        coordinates: [
          [
            [10.45, 20.48, 10],
            [10.46, 20.48, 12],
            [10.46, 20.49, 8],
            [10.45, 20.48, 10],
          ],
        ],
      };

      expect(polygonSchema.safeParse(polygon).success).toBe(true);
    });

    it('should reject the wrong "type" literal', () => {
      const notPolygon = { type: 'MultiPolygon', coordinates: [[[10.45, 20.48]]] };

      expect(polygonSchema.safeParse(notPolygon).success).toBe(false);
    });

    it('should reject a ring with fewer than 4 positions', () => {
      const bad = { type: 'Polygon', coordinates: [ring2D.slice(0, 3)] };

      expect(polygonSchema.safeParse(bad).success).toBe(false);
    });

    it('should reject a coordinate with only one number ([10.45])', () => {
      const bad = { type: 'Polygon', coordinates: [[[10.45], ...ring2D.slice(1)]] };

      expect(polygonSchema.safeParse(bad).success).toBe(false);
    });

    it('should reject a ring that mixes 2D and 3D coordinates', () => {
      const bad = { type: 'Polygon', coordinates: [mixedRing] };

      expect(polygonSchema.safeParse(bad).success).toBe(false);
    });

    it('should reject a coordinate with four numbers', () => {
      const bad = { type: 'Polygon', coordinates: [[[10.45, 20.48, 10, 5], ...ring2D.slice(1)]] };

      expect(polygonSchema.safeParse(bad).success).toBe(false);
    });
  });

  describe('multiPolygonSchema', () => {
    it('should accept a multipolygon with 2D and 3D coordinates', () => {
      const multi = { type: 'MultiPolygon', coordinates: [[ring2D], [ring3D]] };

      expect(multiPolygonSchema.safeParse(multi).success).toBe(true);
    });

    it('should reject a ring with fewer than 4 positions', () => {
      const bad = { type: 'MultiPolygon', coordinates: [[ring2D.slice(0, 3)]] };

      expect(multiPolygonSchema.safeParse(bad).success).toBe(false);
    });

    it('should reject a ring that mixes 2D and 3D coordinates', () => {
      const bad = { type: 'MultiPolygon', coordinates: [[mixedRing]] };

      expect(multiPolygonSchema.safeParse(bad).success).toBe(false);
    });

    it('should reject a polygon shape (one fewer nesting level)', () => {
      const polygon = { type: 'MultiPolygon', coordinates: [ring2D] };

      expect(multiPolygonSchema.safeParse(polygon).success).toBe(false);
    });
  });

  describe('geometrySchema', () => {
    it('should accept a Polygon', () => {
      expect(geometrySchema.safeParse({ type: 'Polygon', coordinates: [ring2D] }).success).toBe(true);
    });

    it('should accept a MultiPolygon', () => {
      expect(geometrySchema.safeParse({ type: 'MultiPolygon', coordinates: [[ring2D]] }).success).toBe(true);
    });

    it('should reject an unsupported geometry type', () => {
      expect(geometrySchema.safeParse({ type: 'Point', coordinates: [10.45, 20.48] }).success).toBe(false);
    });
  });

  describe('bboxSchema', () => {
    it('should accept exactly four numbers', () => {
      expect(bboxSchema.safeParse([10.45, 20.48, 10.46, 20.49]).success).toBe(true);
    });

    it('should reject fewer than four numbers', () => {
      expect(bboxSchema.safeParse([10.45, 20.48, 10.46]).success).toBe(false);
    });

    it.each([[[-181, 20, 10, 21]], [[10, -91, 11, 21]], [[10, 20, 181, 21]], [[10, 20, 11, 91]]])(
      'should reject the bbox %o outside the longitude and latitude ranges',
      (bbox) => {
        expect(bboxSchema.safeParse(bbox).success).toBe(false);
      }
    );
  });
});

describe('geometrySchema coordinates', () => {
  const square = (lon: number, lat: number): unknown => ({
    type: 'Polygon',
    coordinates: [
      [
        [lon, lat],
        [lon + 1, lat],
        [lon + 1, lat + 1],
        [lon, lat],
      ],
    ],
  });

  it('should accept WGS84 coordinates', () => {
    expect(geometrySchema.safeParse(square(10, 20)).success).toBe(true);
  });

  it.each([
    [180.5, 20],
    [-181, 20],
    [10, 90.5],
    [10, -91],
  ])('should reject the coordinate (%d, %d)', (lon, lat) => {
    expect(geometrySchema.safeParse(square(lon, lat)).success).toBe(false);
  });
});
