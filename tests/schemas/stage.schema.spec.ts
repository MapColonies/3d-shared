import { describe, it, expect } from 'vitest';
import {
  deleteFilesStageSchema,
  emptyDataSchema,
  extract3tzStageSchema,
  finalizeIngestionStageSchema,
  jobDataSchema,
  metadataShapefileStageSchema,
  uploadFilesTaskSchema,
  uploadStageSchema,
} from '../../src/schemas';
import { relativePathSchema } from '../../src/schemas/core/file.schema';

const recordId = '0b2f7f8e-4c8e-4f7c-9a52-6a1f3c2d9e10';

const footprint = {
  type: 'Polygon',
  coordinates: [
    [
      [10, 20],
      [11, 20],
      [11, 21],
      [10, 20],
    ],
  ],
};

const metadata = {
  productId: 'PRD',
  productName: 'sample',
  productType: '3DPhotoRealistic',
  classification: '4',
  tilesVersion: '1.0',
  srsId: '4326',
  srsName: 'WGS84GEO',
  producerName: 'ACME',
  productionSystem: 'sys',
  productionSystemVersion: '1',
  productionTimeUTC: '2025-07-10T00:00:00.000Z',
  imagingTimeBeginUTC: '2025-07-06T00:00:00.000Z',
  imagingTimeEndUTC: '2025-07-08T00:00:00.000Z',
  minResolutionMeter: 0.5,
  maxResolutionMeter: 1,
  maxAbsoluteAccuracyCEP90: 2.5,
  maxAbsoluteAccuracyLEP90: 3,
  sensors: ['UAV'],
  footprint,
  region: ['France'],
};

describe('relativePathSchema', () => {
  it.each(['sample/data', 'sample\\data\\tileset.json', 'sample/data\\tileset.json', ' sample '])('should accept %o', (path) => {
    expect(relativePathSchema.safeParse(path).success).toBe(true);
  });

  it('should keep the path as given, so an upload key is not changed', () => {
    expect(relativePathSchema.parse('tiles/a.b3dm ')).toBe('tiles/a.b3dm ');
  });

  it.each([
    '',
    '  ',
    '/mnt/share/sample',
    'C:\\share\\sample',
    '\\\\server\\share\\sample',
    'sample/../other',
    '..\\other',
    'sample\\..\\other',
    'C:/share/sample',
    'C:sample',
  ])('should reject %o', (path) => {
    expect(relativePathSchema.safeParse(path).success).toBe(false);
  });
});

describe('stage and task schemas', () => {
  it.each([
    ['validation / insert-parts stage', metadataShapefileStageSchema, { metadataShapefilePath: 'sample/shape/ShapeMetadata.shp' }],
    ['extract-3tz stage', extract3tzStageSchema, { archivePath: 'sample/data/model.3tz', tempDir: recordId }],
    ['create-upload-tasks / upload-files stage', uploadStageSchema, { sourceDir: 'sample/data', s3KeyPrefix: recordId }],
    ['upload-files task', uploadFilesTaskSchema, { keys: ['tileset.json', 'tiles/0.b3dm'] }],
    ['delete-extracted-3tz stage', deleteFilesStageSchema, { storageProvider: 'FS', paths: [recordId] }],
    ['delete-files stage', deleteFilesStageSchema, { storageProvider: 'S3', paths: [recordId] }],
    ['finalize (ingestion) stage', finalizeIngestionStageSchema, { tilesetFilename: 'tileset.json', metadata }],
    ['delete-parts / finalize (delete) stage and every single task', emptyDataSchema, {}],
  ])('should accept the %s data', (_name, schema, data) => {
    expect(schema.safeParse(data).success).toBe(true);
  });

  it('should reject an upload-files task without keys', () => {
    expect(uploadFilesTaskSchema.safeParse({ keys: [] }).success).toBe(false);
  });

  it('should reject an unknown storage provider', () => {
    expect(deleteFilesStageSchema.safeParse({ storageProvider: 'GPKG', paths: ['a'] }).success).toBe(false);
  });

  it('should reject a non uuid s3KeyPrefix', () => {
    expect(uploadStageSchema.safeParse({ sourceDir: 'sample/data', s3KeyPrefix: 'sample' }).success).toBe(false);
  });

  it('should reject a recordId in the stage or task data, since it lives in the job data', () => {
    expect(emptyDataSchema.safeParse({ recordId }).success).toBe(false);
  });

  it('should reject record dates that are not ISO date-times', () => {
    const stage = { tilesetFilename: 'tileset.json', metadata: { ...metadata, imagingTimeBeginUTC: '06/07/2025' } };

    expect(finalizeIngestionStageSchema.safeParse(stage).success).toBe(false);
  });

  it('should compare the imaging dates in time and not as text', () => {
    const changes = { imagingTimeBeginUTC: '2025-07-08T02:00:00+03:00', imagingTimeEndUTC: '2025-07-08T00:00:00.000Z' };
    const stage = { tilesetFilename: 'tileset.json', metadata: { ...metadata, ...changes } };

    expect(finalizeIngestionStageSchema.safeParse(stage).success).toBe(true);
  });

  const finalizeIngestion = (changes: Record<string, unknown>): unknown => ({
    tilesetFilename: 'tileset.json',
    metadata: { ...metadata, ...changes },
  });

  it('should trim the record product id and collapse repeated whitespace in the product name', () => {
    const result = finalizeIngestionStageSchema.parse(finalizeIngestion({ productId: ' PRD_north ', productName: 'sample   north' }));

    expect(result.metadata).toMatchObject({ productId: 'PRD_north', productName: 'sample north' });
  });

  it('should accept a production date with a time zone offset', () => {
    expect(finalizeIngestionStageSchema.safeParse(finalizeIngestion({ productionTimeUTC: '2025-07-10T00:00:00+03:00' })).success).toBe(true);
  });

  it.each([
    ['minResolutionMeter', { minResolutionMeter: 0.001 }],
    ['maxAbsoluteAccuracyCEP90', { maxAbsoluteAccuracyCEP90: 1000 }],
    ['maxAbsoluteAccuracySEP90', { maxAbsoluteAccuracySEP90: 1000 }],
    ['maxRelativeAccuracySEP90', { maxRelativeAccuracySEP90: 1000 }],
    ['minResolutionMeter', { minResolutionMeter: 2, maxResolutionMeter: 1 }],
    ['imagingTimeBeginUTC', { imagingTimeBeginUTC: '2025-07-09T00:00:00.000Z' }],
    ['productName', { productName: 'a'.repeat(121) }],
    ['productBBox', { productBBox: '1,2,3,4' }],
    ['productId', { productId: 'PRD north' }],
    ['srsId', { srsId: '99999' }],
    ['srsId', { srsId: 'EPSG:4326' }],
  ])('should reject finalize metadata with an invalid %s', (_field, changes) => {
    expect(finalizeIngestionStageSchema.safeParse(finalizeIngestion(changes)).success).toBe(false);
  });

  it('should reject a finalize stage whose metadata has an unknown product type', () => {
    const data = { tilesetFilename: 'tileset.json', metadata: { ...metadata, productType: 'ORTHOPHOTO' } };

    expect(finalizeIngestionStageSchema.safeParse(data).success).toBe(false);
  });
});

describe('jobDataSchema', () => {
  it('should accept the recordId, productId and productName', () => {
    expect(jobDataSchema.safeParse({ recordId, productId: 'PRD', productName: 'sample' }).success).toBe(true);
  });

  it('should trim the product id and collapse repeated whitespace in the product name, like the ingestion', () => {
    expect(jobDataSchema.parse({ recordId, productId: ' PRD_north ', productName: '    aaa    ffgf dsv  dsv      r    ' })).toMatchObject({
      productId: 'PRD_north',
      productName: 'aaa ffgf dsv dsv r',
    });
  });

  it.each([
    { productId: '   ', productName: 'sample' },
    { productId: 'PRD north', productName: 'sample' },
    { productId: '1PRD', productName: 'sample' },
    { productId: 'PRD-north', productName: 'sample' },
    { productId: `A${'a'.repeat(37)}`, productName: 'sample' },
    { productId: 'PRD', productName: 'a'.repeat(121) },
  ])('should reject %o', (changes) => {
    expect(jobDataSchema.safeParse({ recordId, ...changes }).success).toBe(false);
  });
});
