import { readFileSync } from 'node:fs';
import { describe, it, expect } from 'vitest';
import { parse } from 'yaml';
import { catalogRecordResponseSchema } from '../../src/schemas/catalog';
import { jobRecordMetadataSchema, productIdSchema } from '../../src/schemas/ingestion';
import { CATALOG_RECORD_OPENAPI_PATH, buildCatalogRecordOpenApi } from '../../scripts/openapi';

const omit = <T extends Record<string, unknown>>(value: T, field: string): Partial<T> =>
  Object.fromEntries(Object.entries(value).filter(([key]) => key !== field)) as Partial<T>;

const metadata = {
  productId: 'SAMPLE_3D',
  productName: 'sample',
  productType: '3DPhotoRealistic',
  imagingTimeBeginUTC: '2025-01-01T00:00:00.000Z',
  imagingTimeEndUTC: '2025-02-01T00:00:00.000Z',
  minResolutionMeter: 0.5,
  maxResolutionMeter: 2,
  maxAbsoluteAccuracyCEP90: 3,
  maxAbsoluteAccuracyLEP90: 4,
  sensors: ['OTHER'],
  footprint: {
    type: 'Polygon',
    coordinates: [
      [
        [10, 20],
        [11, 20],
        [11, 21],
        [10, 20],
      ],
    ],
  },
  tilesVersion: '1.0',
  srsId: '4326',
  srsName: 'WGS84GEO',
  region: ['France'],
  classification: '5',
  productionSystem: 'sys',
  productionSystemVersion: '1.0',
  productionTimeUTC: '2025-03-01T00:00:00.000Z',
  producerName: 'ACME',
};

describe('jobRecordMetadataSchema', () => {
  it('should accept metadata without the optional accuracies', () => {
    expect(jobRecordMetadataSchema.safeParse(metadata).success).toBe(true);
  });

  it.each(['minResolutionMeter', 'maxResolutionMeter', 'maxAbsoluteAccuracyCEP90', 'maxAbsoluteAccuracyLEP90', 'footprint', 'region'])(
    'should reject metadata without %s',
    (field) => {
      expect(jobRecordMetadataSchema.safeParse(omit(metadata, field)).success).toBe(false);
    }
  );

  it('should accept null relative accuracies', () => {
    expect(jobRecordMetadataSchema.safeParse({ ...metadata, maxRelativeAccuracyCEP90: null, maxRelativeAccuracyLEP90: null }).success).toBe(true);
  });

  it.each([
    ['minResolutionMeter', 0.001],
    ['maxAbsoluteAccuracyCEP90', 1000],
    ['maxAbsoluteAccuracySEP90', 1000],
    ['maxRelativeAccuracySEP90', 1000],
  ])('should reject %s out of range', (field, value) => {
    expect(jobRecordMetadataSchema.safeParse({ ...metadata, [field]: value }).success).toBe(false);
  });

  it('should accept SEP90 accuracies up to 999', () => {
    expect(jobRecordMetadataSchema.safeParse({ ...metadata, maxAbsoluteAccuracySEP90: 999, maxRelativeAccuracySEP90: 999 }).success).toBe(true);
  });

  it.each([
    ['imagingTimeBeginUTC', { imagingTimeBeginUTC: '2025-03-01T00:00:00.000Z' }],
    ['minResolutionMeter', { minResolutionMeter: 3 }],
  ])('should reject a record whose %s is out of order', (field, changes) => {
    const result = jobRecordMetadataSchema.safeParse({ ...metadata, ...changes });

    expect(result.error?.issues.map((issue) => issue.path[0])).toEqual([field]);
  });

  it('should trim the classification', () => {
    expect(jobRecordMetadataSchema.parse({ ...metadata, classification: ' 5 ' }).classification).toBe('5');
  });

  it.each([
    ['the end date is in the past', 'imagingTimeBeginUTC'],
    ['the end date is in the future too', 'imagingTimeEndUTC'],
  ])('should reject an imaging start date in the future when %s', (_case, field) => {
    const tomorrow = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString();
    const dayAfter = new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString();
    const imagingTimeEndUTC = field === 'imagingTimeBeginUTC' ? metadata.imagingTimeEndUTC : dayAfter;

    const result = jobRecordMetadataSchema.safeParse({ ...metadata, imagingTimeBeginUTC: tomorrow, imagingTimeEndUTC });

    expect(result.error?.issues.map((issue) => issue.path[0])).toEqual([field]);
  });

  it('should reject an imaging end date in the future', () => {
    const tomorrow = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString();
    const result = jobRecordMetadataSchema.safeParse({ ...metadata, imagingTimeEndUTC: tomorrow });

    expect(result.error?.issues.map((issue) => issue.path[0])).toEqual(['imagingTimeEndUTC']);
  });

  it('should accept keywords', () => {
    expect(jobRecordMetadataSchema.safeParse({ ...metadata, keywords: 'sample, city' }).success).toBe(true);
  });

  it('should reject a product type that is not 3D', () => {
    expect(jobRecordMetadataSchema.safeParse({ ...metadata, productType: 'Orthophoto' }).success).toBe(false);
  });

  it('should reject unknown fields', () => {
    expect(jobRecordMetadataSchema.safeParse({ ...metadata, productBBox: '1,2,3,4' }).success).toBe(false);
  });

  it('should simplify the whitespace of the product name', () => {
    expect(jobRecordMetadataSchema.parse({ ...metadata, productName: '  sample   north ' }).productName).toBe('sample north');
  });

  it('should reject an srsId that is not an EPSG code', () => {
    expect(jobRecordMetadataSchema.safeParse({ ...metadata, srsId: '99999' }).success).toBe(false);
  });
});

describe('productIdSchema', () => {
  it('should accept a productId that follows the raster rule', () => {
    expect(productIdSchema.safeParse('PRD_north').success).toBe(true);
  });

  it('should reject a productId that breaks the raster rule', () => {
    expect(productIdSchema.safeParse('1-PRD').success).toBe(false);
  });
});

describe('catalogRecordResponseSchema', () => {
  const record = {
    id: '0b2f7f8e-4c8e-4f7c-9a52-6a1f3c2d9e10',
    productVersion: 1,
    ...metadata,
    productStatus: 'UNPUBLISHED',
    type: 'RECORD_3D',
    links: [{ name: 'tileset', protocol: '3D_LAYER', url: 'https://nginx-s3/0b2f7f8e/tileset.json' }],
    insertDateUTC: '2025-03-02T00:00:00.000Z',
    updateDateUTC: '2025-03-05T00:00:00.000Z',
  };

  it('should accept a full catalog record', () => {
    expect(catalogRecordResponseSchema.safeParse(record).success).toBe(true);
  });

  it('should accept a record without links', () => {
    expect(catalogRecordResponseSchema.safeParse(omit(record, 'links')).success).toBe(true);
  });

  it.each(['id', 'productId', 'productVersion', 'productStatus', 'type', 'insertDateUTC', 'updateDateUTC'])(
    'should reject a record without %s',
    (field) => {
      expect(catalogRecordResponseSchema.safeParse(omit(record, field)).success).toBe(false);
    }
  );

  it.each([
    ['productVersion', 0],
    ['productStatus', 'DELETED'],
    ['type', 'RECORD_RASTER'],
    ['id', 'not-a-uuid'],
  ])('should reject %s %o', (field, value) => {
    expect(catalogRecordResponseSchema.safeParse({ ...record, [field]: value }).success).toBe(false);
  });
});

describe('catalog record openapi', () => {
  it('should match the zod schemas, run npm run generate:openapi after changing them', () => {
    expect(parse(readFileSync(CATALOG_RECORD_OPENAPI_PATH, 'utf8'))).toEqual(parse(buildCatalogRecordOpenApi()));
  });
});
