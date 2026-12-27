import { describe, it, expect } from 'vitest';
import {
  deleteFilesStageSchema,
  emptyDataSchema,
  finalizeIngestionStageSchema,
  ingestionJobDataSchema,
  jobDataSchema,
  metadataShapefileStageSchema,
  sourceDestSchema,
  uploadFilesTaskSchema,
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
    ['extract-3tz stage', sourceDestSchema, { source: 'sample/data/model.3tz', dest: recordId }],
    ['create-upload-tasks / upload-files stage', sourceDestSchema, { source: 'sample/data', dest: recordId }],
    ['upload-files task', uploadFilesTaskSchema, { files: [{ source: 'sample/data/tiles/0.b3dm', dest: `${recordId}/tiles/0.b3dm` }] }],
    ['delete-extracted-3tz stage', deleteFilesStageSchema, { storageProvider: 'FS', dir: recordId }],
    ['delete-files stage', deleteFilesStageSchema, { storageProvider: 'S3', dir: recordId }],
    ['finalize (ingestion) stage', finalizeIngestionStageSchema, { tilesetPath: `${recordId}/tileset.json` }],
    ['delete-parts / finalize (delete) stage and every single task', emptyDataSchema, {}],
  ])('should accept the %s data', (_name, schema, data) => {
    expect(schema.safeParse(data).success).toBe(true);
  });

  it.each([
    ['no files', []],
    ['a file without a dest', [{ source: 'sample/data/tileset.json' }]],
    ['a file without a source', [{ dest: `${recordId}/tileset.json` }]],
  ])('should reject an upload-files task with %s', (_name, files) => {
    expect(uploadFilesTaskSchema.safeParse({ files }).success).toBe(false);
  });

  it('should reject an unknown storage provider', () => {
    expect(deleteFilesStageSchema.safeParse({ storageProvider: 'GPKG', dir: 'a' }).success).toBe(false);
  });

  it.each(['', '../other', '/mnt/share', '.', './', '.\\', './.', './/', ' . '])('should reject deleting the dir %o', (dir) => {
    expect(deleteFilesStageSchema.safeParse({ storageProvider: 'FS', dir }).success).toBe(false);
  });

  it.each([recordId, `./${recordId}`, `${recordId}/`, '.hidden'])('should accept deleting the dir %o', (dir) => {
    expect(deleteFilesStageSchema.safeParse({ storageProvider: 'FS', dir }).success).toBe(true);
  });

  it('should accept the storage root as a source, since a model can sit there', () => {
    expect(sourceDestSchema.safeParse({ source: '.', dest: recordId }).success).toBe(true);
  });

  it('should reject a recordId in the stage or task data, since it lives in the job data', () => {
    expect(emptyDataSchema.safeParse({ recordId }).success).toBe(false);
  });
});

describe('ingestionJobDataSchema', () => {
  const ingestionJobData = (changes: Record<string, unknown> = {}): unknown => ({
    recordId,
    productId: 'PRD',
    productName: 'sample',
    metadata: { ...metadata, ...changes },
  });

  it('should accept the job identity with the record metadata', () => {
    expect(ingestionJobDataSchema.safeParse(ingestionJobData()).success).toBe(true);
  });

  it('should reject a job without metadata', () => {
    expect(ingestionJobDataSchema.safeParse({ recordId, productId: 'PRD', productName: 'sample' }).success).toBe(false);
  });

  it('should compare the imaging dates in time and not as text', () => {
    const changes = { imagingTimeBeginUTC: '2025-07-08T02:00:00+03:00', imagingTimeEndUTC: '2025-07-08T00:00:00.000Z' };

    expect(ingestionJobDataSchema.safeParse(ingestionJobData(changes)).success).toBe(true);
  });

  it('should trim the record product id and collapse repeated whitespace in the product name', () => {
    const result = ingestionJobDataSchema.parse(ingestionJobData({ productId: ' PRD_north ', productName: 'sample   north' }));

    expect(result.metadata).toMatchObject({ productId: 'PRD_north', productName: 'sample north' });
  });

  it('should accept a production date with a time zone offset', () => {
    expect(ingestionJobDataSchema.safeParse(ingestionJobData({ productionTimeUTC: '2025-07-10T00:00:00+03:00' })).success).toBe(true);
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
    ['imagingTimeBeginUTC', { imagingTimeBeginUTC: '06/07/2025' }],
    ['productType', { productType: 'ORTHOPHOTO' }],
    ['srsId', { srsId: '99999' }],
    ['srsId', { srsId: 'EPSG:4326' }],
  ])('should reject metadata with an invalid %s', (_field, changes) => {
    expect(ingestionJobDataSchema.safeParse(ingestionJobData(changes)).success).toBe(false);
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
