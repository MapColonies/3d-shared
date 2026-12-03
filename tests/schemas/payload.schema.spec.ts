import { describe, it, expect } from 'vitest';
import { ingestion3DPayloadSchema } from '../../src/schemas/ingestion/payload.schema';
import { LAYER_3D_PRODUCT_TYPE_LIST } from '../../src/constants/core';

const validPayload = {
  modelPath: '\\\\share\\models\\sample\\data\\tileset.json',
  productShapefilePath: '\\\\share\\models\\sample\\shape\\Product.shp',
  metadataShapefilePath: '\\\\share\\models\\sample\\shape\\ShapeMetadata.shp',
  productName: 'sample',
  productType: LAYER_3D_PRODUCT_TYPE_LIST[0],
  classification: 'Unclassified',
  region: ['France'],
  srsId: '4326',
  srsName: 'WGS84GEO',
  producerName: 'ACME',
};

describe('ingestion3DPayloadSchema', () => {
  const issuePaths = (payload: Record<string, unknown>): string[] => {
    const result = ingestion3DPayloadSchema.safeParse(payload);
    return result.success ? [] : result.error.issues.map((issue) => issue.path.join('.'));
  };

  it('should accept a valid payload', () => {
    expect(ingestion3DPayloadSchema.safeParse(validPayload)).toEqual({ success: true, data: validPayload });
  });

  it.each(LAYER_3D_PRODUCT_TYPE_LIST)('should accept the product type %s', (productType) => {
    expect(ingestion3DPayloadSchema.safeParse({ ...validPayload, productType }).success).toBe(true);
  });

  it.each([{ productType: 'NOT_A_3D_TYPE' }, { productType: '' }, { productType: 1 }])('should reject the product type %o', (override) => {
    expect(issuePaths({ ...validPayload, ...override })).toEqual(['productType']);
  });

  it.each([
    'modelPath',
    'productShapefilePath',
    'metadataShapefilePath',
    'productName',
    'productType',
    'classification',
    'region',
    'srsId',
    'srsName',
    'producerName',
  ])('should reject a payload without the mandatory field %s', (field) => {
    const missing: Record<string, unknown> = { ...validPayload };
    delete missing[field];

    expect(issuePaths(missing)).toEqual([field]);
  });

  it.each([
    'modelPath',
    'productShapefilePath',
    'metadataShapefilePath',
    'productName',
    'productType',
    'classification',
    'region',
    'srsId',
    'srsName',
    'producerName',
  ])('should reject a payload with a null mandatory field %s', (field) => {
    expect(issuePaths({ ...validPayload, [field]: null })).toEqual([field]);
  });

  it.each(['modelPath', 'productShapefilePath', 'metadataShapefilePath'].flatMap((field) => ['', ' ', 1].map((value) => ({ field, value }))))(
    'should reject the $field value $value',
    ({ field, value }) => {
      expect(issuePaths({ ...validPayload, [field]: value })).toEqual([field]);
    }
  );

  it('should trim the paths', () => {
    expect(ingestion3DPayloadSchema.parse({ ...validPayload, modelPath: ` ${validPayload.modelPath} ` }).modelPath).toBe(validPayload.modelPath);
  });

  it.each([
    { region: [] },
    { region: undefined },
    { region: null },
    { region: 'bla bla' },
    { region: [''] },
    { region: [' '] },
    { region: ['France', ''] },
    { region: [1] },
  ])('should reject the region %o', (override) => {
    expect(issuePaths({ ...validPayload, ...override })).toEqual([expect.stringMatching(/^region/)]);
  });

  it.each([
    { region: ['France', 'France'], expected: ['France'] },
    { region: ['France', ' France '], expected: ['France'] },
    { region: ['Texas', 'Paris', 'London', 'Paris', 'Texas', 'Texas'], expected: ['Texas', 'Paris', 'London'] },
  ])('should join repeated regions $region into $expected', ({ region, expected }) => {
    expect(ingestion3DPayloadSchema.parse({ ...validPayload, region }).region).toEqual(expected);
  });

  it('should accept several regions and trim them', () => {
    expect(ingestion3DPayloadSchema.parse({ ...validPayload, region: [' France ', 'USA'] }).region).toEqual(['France', 'USA']);
  });

  it.each([
    { classification: '4', expected: '4' },
    { classification: 'Unclassified', expected: 'Unclassified' },
    { classification: ' סודי ', expected: 'סודי' },
  ])('should accept the classification code $classification', ({ classification, expected }) => {
    expect(ingestion3DPayloadSchema.parse({ ...validPayload, classification }).classification).toBe(expected);
  });

  it.each([{ classification: '' }, { classification: '  ' }, { classification: 4 }])('should reject the classification %o', (override) => {
    expect(issuePaths({ ...validPayload, ...override })).toEqual(['classification']);
  });

  it.each([
    { productSubType: 'mesh' },
    { description: 'a description' },
    { keywords: 'city,model' },
    { productSubType: 'mesh', description: 'a description', keywords: 'city,model' },
    { productSubType: null, description: null, keywords: null },
  ])('should accept the optional fields %o', (optionals) => {
    expect(ingestion3DPayloadSchema.parse({ ...validPayload, ...optionals })).toEqual({ ...validPayload, ...optionals });
  });

  it.each([
    ['productSubType', 1],
    ['description', 1],
    ['description', ['text']],
    ['keywords', 1],
    ['keywords', ['city']],
  ])('should reject the optional field %s with the value %o', (field, value) => {
    expect(issuePaths({ ...validPayload, [field]: value })).toEqual([field]);
  });

  it('should drop unknown fields', () => {
    expect(ingestion3DPayloadSchema.parse({ ...validPayload, unknown: 'x' })).toEqual(validPayload);
  });
});
