import { describe, it, expect } from 'vitest';
import {
  deleteFilesTaskSchema,
  extract3tzTaskSchema,
  insertPartsTaskSchema,
  insertRecordTaskSchema,
  jobDataSchema,
  recordTaskSchema,
  deletePartsTaskSchema,
  planUploadTaskSchema,
  uploadFilesTaskSchema,
  validateShapefilesTaskSchema,
} from '../../src/schemas/jobnik';
import { relativePathSchema } from '../../src/schemas/jobnik/common.schema';

const recordId = '0b2f7f8e-4c8e-4f7c-9a52-6a1f3c2d9e10';

const footprint = {
  type: 'Polygon',
  coordinates: [
    [
      [34, 32],
      [35, 32],
      [35, 33],
      [34, 32],
    ],
  ],
};

const metadata = {
  productId: 'AFL',
  productName: 'afula',
  productType: '3DPhotoRealistic',
  classification: 'abc123',
  srsId: '4326',
  srsName: 'WGS84GEO',
  producerName: 'IDFMU',
  productionSystem: 'sys',
  productionSystemVersion: '1',
  productionDate: '2025-07-10T00:00:00.000Z',
  imagingTimeBeginUTC: '2025-07-06T00:00:00.000Z',
  imagingTimeEndUTC: '2025-07-08T00:00:00.000Z',
  minResolutionMeter: 0.5,
  maxResolutionMeter: 1,
  maxAbsoluteAccuracyCEP90: 2.5,
  maxAbsoluteAccuracyLEP90: 3,
  sensors: ['UAV'],
};

describe('relativePathSchema', () => {
  it.each(['afula/data', 'afula\\data\\tileset.json', 'afula/data\\tileset.json', ' afula '])('should accept %o', (path) => {
    expect(relativePathSchema.safeParse(path).success).toBe(true);
  });

  it('should keep the path as given, so an upload key is not changed', () => {
    expect(relativePathSchema.parse('tiles/a.b3dm ')).toBe('tiles/a.b3dm ');
  });

  it.each([
    '',
    '  ',
    '/mnt/share/afula',
    'C:\\share\\afula',
    '\\\\server\\share\\afula',
    'afula/../other',
    '..\\other',
    'afula\\..\\other',
    'C:/share/afula',
    'C:afula',
  ])('should reject %o', (path) => {
    expect(relativePathSchema.safeParse(path).success).toBe(false);
  });
});

describe('task schemas', () => {
  it.each([
    ['validate-shapefiles', validateShapefilesTaskSchema, { recordId, metadataShapefilePath: 'afula/shape/ShapeMetadata.shp' }],
    ['extract-3tz', extract3tzTaskSchema, { archivePath: 'afula/data/model.3tz', tempDir: `temp/${recordId}` }],
    ['plan-upload', planUploadTaskSchema, { sourceDir: 'afula/data', s3KeyPrefix: recordId }],
    ['upload-files', uploadFilesTaskSchema, { sourceDir: 'afula/data', s3KeyPrefix: recordId, keys: ['tileset.json', 'tiles/0.b3dm'] }],
    ['delete-temp-files', deleteFilesTaskSchema, { storageProvider: 'FS', paths: [`temp/${recordId}`] }],
    ['delete-model-files', deleteFilesTaskSchema, { storageProvider: 'S3', paths: [`${recordId}/`] }],
    ['insert-parts', insertPartsTaskSchema, { productId: 'AFL', productVersion: 1, metadataShapefilePath: 'afula/shape/ShapeMetadata.shp' }],
    ['insert-record', insertRecordTaskSchema, { recordId, tilesetFilename: 'tileset.json', metadata, footprint, region: ['France'] }],
    ['delete-parts', deletePartsTaskSchema, { productId: 'AFL', productVersion: 1 }],
    ['delete-record', recordTaskSchema, { recordId }],
  ])('should accept the %s task data', (_stage, schema, data) => {
    expect(schema.safeParse(data).success).toBe(true);
  });

  it('should reject an upload-files task without keys', () => {
    expect(uploadFilesTaskSchema.safeParse({ sourceDir: 'afula/data', s3KeyPrefix: recordId, keys: [] }).success).toBe(false);
  });

  it('should reject an unknown storage provider', () => {
    expect(deleteFilesTaskSchema.safeParse({ storageProvider: 'GPKG', paths: ['a'] }).success).toBe(false);
  });

  it('should reject a non uuid recordId', () => {
    expect(recordTaskSchema.safeParse({ recordId: 'afula' }).success).toBe(false);
  });

  it.each([
    { productId: '1-AFL', productVersion: 1 },
    { productId: 'AFL', productVersion: 0 },
  ])('should reject the parts key %o', (key) => {
    expect(deletePartsTaskSchema.safeParse(key).success).toBe(false);
  });

  it('should reject record dates that are not ISO date-times', () => {
    const task = {
      recordId,
      tilesetFilename: 'tileset.json',
      metadata: { ...metadata, imagingTimeBeginUTC: '06/07/2025' },
      footprint,
      region: ['France'],
    };

    expect(insertRecordTaskSchema.safeParse(task).success).toBe(false);
  });

  it('should compare the imaging dates in time and not as text', () => {
    const changes = { imagingTimeBeginUTC: '2025-07-08T02:00:00+03:00', imagingTimeEndUTC: '2025-07-08T00:00:00.000Z' };
    const task = { recordId, tilesetFilename: 'tileset.json', metadata: { ...metadata, ...changes }, footprint, region: ['France'] };

    expect(insertRecordTaskSchema.safeParse(task).success).toBe(true);
  });

  const insertRecord = (changes: Record<string, unknown>): unknown => ({
    recordId,
    tilesetFilename: 'tileset.json',
    metadata: { ...metadata, ...changes },
    footprint,
    region: ['France'],
  });

  it('should trim the record product id and collapse repeated whitespace in the product name', () => {
    const result = insertRecordTaskSchema.parse(insertRecord({ productId: ' AFL_north ', productName: 'afula   north' }));

    expect(result.metadata).toMatchObject({ productId: 'AFL_north', productName: 'afula north' });
  });

  it('should accept a production date with a time zone offset', () => {
    expect(insertRecordTaskSchema.safeParse(insertRecord({ productionDate: '2025-07-10T00:00:00+03:00' })).success).toBe(true);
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
    ['productId', { productId: 'AFL north' }],
    ['srsId', { srsId: '99999' }],
    ['srsId', { srsId: 'EPSG:4326' }],
  ])('should reject insert-record metadata with an invalid %s', (_field, changes) => {
    expect(insertRecordTaskSchema.safeParse(insertRecord(changes)).success).toBe(false);
  });

  it('should reject an insert-record task whose metadata has an unknown product type', () => {
    const data = { recordId, tilesetFilename: 'tileset.json', metadata: { ...metadata, productType: 'ORTHOPHOTO' }, footprint, region: ['France'] };

    expect(insertRecordTaskSchema.safeParse(data).success).toBe(false);
  });
});

describe('jobDataSchema', () => {
  it('should accept the recordId, productId and productName', () => {
    expect(jobDataSchema.safeParse({ recordId, productId: 'AFL', productName: 'afula' }).success).toBe(true);
  });

  it('should trim the product id and collapse repeated whitespace in the product name, like the ingestion', () => {
    expect(jobDataSchema.parse({ recordId, productId: ' AFL_north ', productName: '    aaa    ffgf dsv  dsv      r    ' })).toMatchObject({
      productId: 'AFL_north',
      productName: 'aaa ffgf dsv dsv r',
    });
  });

  it.each([
    { productId: '   ', productName: 'afula' },
    { productId: 'AFL north', productName: 'afula' },
    { productId: '1AFL', productName: 'afula' },
    { productId: 'AFL-north', productName: 'afula' },
    { productId: `A${'a'.repeat(37)}`, productName: 'afula' },
    { productId: 'AFL', productName: 'a'.repeat(121) },
  ])('should reject %o', (changes) => {
    expect(jobDataSchema.safeParse({ recordId, ...changes }).success).toBe(false);
  });
});
