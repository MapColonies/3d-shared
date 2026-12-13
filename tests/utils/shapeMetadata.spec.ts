import { describe, it, expect } from 'vitest';
import { extractProductShapefileRow, extractShapeMetadataRow, extractShapeMetadataRows } from '../../src/utils/shapeMetadata';
import { PRODUCT_SHAPEFILE_COLUMNS, SHAPE_METADATA_COLUMNS } from '../../src/constants/ingestion';
import { partFields, productShapefileFields } from '../../src/schemas/ingestion';

const POLYGON = {
  type: 'Polygon',
  coordinates: [
    [
      [2.33, 48.85],
      [2.35, 48.85],
      [2.35, 48.87],
      [2.33, 48.87],
      [2.33, 48.85],
    ],
  ],
};

const feature = (properties: Record<string, unknown> | null): { geometry: unknown; properties: Record<string, unknown> | null } => ({
  geometry: POLYGON,
  properties,
});

const extractRow = (properties: Record<string, unknown>): ReturnType<typeof extractShapeMetadataRow> => extractShapeMetadataRow(feature(properties));

const row = (overrides: Record<string, unknown> = {}): Record<string, unknown> => ({
  id: 1,
  prodID: 'PRD',
  prodName: 'sample',
  producer: 'ACME',
  prodDate: { year: 2025, month: 7, day: 10 },
  dateStart: { year: 2025, month: 7, day: 6 },
  dateEnd: { year: 2025, month: 7, day: 8 },
  minResM: 0.5,
  maxResM: 1,
  absCep90: 2.5,
  absLep90: 3,
  sensors: 'UAV, OTHER',
  countries: 'France',
  ...overrides,
});

const MANDATORY_FIELDS = [
  'id',
  'prodID',
  'prodName',
  'producer',
  'prodDate',
  'dateStart',
  'dateEnd',
  'minResM',
  'maxResM',
  'absCep90',
  'absLep90',
  'sensors',
  'countries',
];

const errorsOf = (properties: Record<string, unknown>): string[] => {
  const result = extractRow(properties);
  return result.success ? [] : result.errors;
};

const utcDay = (date: Date): Record<string, number> => ({ year: date.getUTCFullYear(), month: date.getUTCMonth() + 1, day: date.getUTCDate() });

const columnMaps: { name: string; columnMap: Record<string, { column: string }>; fields: object }[] = [
  { name: 'SHAPE_METADATA_COLUMNS', columnMap: SHAPE_METADATA_COLUMNS, fields: partFields },
  { name: 'PRODUCT_SHAPEFILE_COLUMNS', columnMap: PRODUCT_SHAPEFILE_COLUMNS, fields: productShapefileFields },
];

describe.each(columnMaps)('$name', ({ columnMap, fields }) => {
  it('should give every field exactly one column', () => {
    expect(Object.keys(columnMap).sort()).toEqual(Object.keys(fields).sort());
  });

  it('should not read the same column twice', () => {
    const columns = Object.values(columnMap).map(({ column }) => column);

    expect(new Set(columns).size).toBe(columns.length);
  });

  it('should fit every column in a shapefile attribute name (10 characters)', () => {
    expect(Object.values(columnMap).filter(({ column }) => column.length > 10)).toEqual([]);
  });
});

describe('extractShapeMetadataRow', () => {
  describe('row', () => {
    it('should read a full row into the model property names', () => {
      const result = extractRow(
        row({
          absSep90: 4,
          relCep90: 1,
          relLep90: 1.5,
          relSep90: 2,
          id: 7,
          countries: 'France, USA',
          cities: 'Sample',
          inliersAmt: 12,
          accAlg: 'alg',
          mean: 0.1,
          std: 0.02,
        })
      );

      expect(result).toEqual({
        success: true,
        data: {
          productId: 'PRD',
          productName: 'sample',
          producerName: 'ACME',
          productionTimeUTC: '2025-07-10T00:00:00.000Z',
          imagingTimeBeginUTC: '2025-07-06T00:00:00.000Z',
          imagingTimeEndUTC: '2025-07-08T00:00:00.000Z',
          minResolutionMeter: 0.5,
          maxResolutionMeter: 1,
          maxAbsoluteAccuracyCEP90: 2.5,
          maxAbsoluteAccuracyLEP90: 3,
          maxAbsoluteAccuracySEP90: 4,
          maxRelativeAccuracyCEP90: 1,
          maxRelativeAccuracyLEP90: 1.5,
          maxRelativeAccuracySEP90: 2,
          sensors: ['UAV', 'OTHER'],
          partId: 7,
          countries: ['France', 'USA'],
          cities: ['Sample'],
          inliersAmt: 12,
          accAlg: 'alg',
          mean: 0.1,
          std: 0.02,
          footprint: POLYGON,
        },
      });
    });

    it('should report every mandatory attribute of an empty row', () => {
      expect(errorsOf({})).toEqual(MANDATORY_FIELDS.map((field) => `ShapeMetadata: ${field} is mandatory`));
    });

    it('should drop properties that are not part of the metadata', () => {
      const result = extractRow(
        row(
          Object.fromEntries([
            ['Shape_Area', 12.5],
            ['OBJECTID', 3],
          ])
        )
      );

      expect(result.success).toBe(true);
      expect(result).not.toHaveProperty('data.Shape_Area');
      expect(result).not.toHaveProperty('data.OBJECTID');
    });

    it('should leave every optional attribute undefined when absent, null or blank', () => {
      const result = extractRow(
        row({ absSep90: undefined, relCep90: null, relLep90: '', relSep90: '  ', cities: '', inliersAmt: null, accAlg: '', std: null })
      );

      expect(result).toMatchObject({
        success: true,
        data: {
          maxAbsoluteAccuracySEP90: undefined,
          maxRelativeAccuracyCEP90: undefined,
          maxRelativeAccuracyLEP90: undefined,
          maxRelativeAccuracySEP90: undefined,
          cities: undefined,
          inliersAmt: undefined,
          accAlg: undefined,
          mean: undefined,
          std: undefined,
        },
      });
    });
  });

  describe.each(['prodID', 'prodName', 'producer'])('mandatory text %s', (field) => {
    it.each([{ value: undefined }, { value: null }, { value: '' }, { value: '   ' }])('should report $value as mandatory', ({ value }) => {
      expect(errorsOf(row({ [field]: value }))).toEqual([`ShapeMetadata: ${field} is mandatory`]);
    });

    it.each([{ value: 5 }, { value: true }, { value: ['a'] }])('should reject the non-text value $value', ({ value }) => {
      expect(errorsOf(row({ [field]: value }))).toEqual([`ShapeMetadata: ${field} must be text`]);
    });
  });

  describe('text', () => {
    it('should trim text', () => {
      expect(extractRow(row({ prodID: ' PRD ', accAlg: ' alg ' }))).toMatchObject({
        success: true,
        data: { productId: 'PRD', accAlg: 'alg' },
      });
    });

    it('should accept a product name of exactly the allowed length, after trimming', () => {
      const name = 'a'.repeat(120);

      expect(extractRow(row({ prodName: ` ${name} ` }))).toMatchObject({ success: true, data: { productName: name } });
    });

    it('should collapse repeated whitespace in the product name', () => {
      expect(extractRow(row({ prodName: ' sample \t  north ' }))).toMatchObject({
        success: true,
        data: { productName: 'sample north' },
      });
    });

    it.each(['PRD north', '1PRD', 'PRD-north', `A${'a'.repeat(37)}`])('should reject the product id %o', (prodID) => {
      expect(errorsOf(row({ prodID }))).toEqual(['ShapeMetadata: prodID must start with a letter and contain only letters, numbers and underscores']);
    });

    it('should check the product name length after collapsing whitespace', () => {
      const name = `${'a'.repeat(60)}   ${'a'.repeat(59)}`;

      expect(extractRow(row({ prodName: name }))).toMatchObject({
        success: true,
        data: { productName: `${'a'.repeat(60)} ${'a'.repeat(59)}` },
      });
    });

    it('should reject a product name longer than the allowed length', () => {
      expect(errorsOf(row({ prodName: 'a'.repeat(121) }))).toEqual(['ShapeMetadata: prodName must be at most 120 characters']);
    });

    it.each(['accAlg'])('should reject a non-text value in the optional text %s', (field) => {
      expect(errorsOf(row({ [field]: 12 }))).toEqual([`ShapeMetadata: ${field} must be text`]);
    });
  });

  describe('numbers', () => {
    it.each(['minResM', 'maxResM', 'absCep90', 'absLep90', 'id'])('should report a missing %s as mandatory', (field) => {
      expect(errorsOf(row({ [field]: null }))).toEqual([`ShapeMetadata: ${field} is mandatory`]);
    });

    it.each([
      ['absCep90', 'abc'],
      ['absCep90', '2.5'],
      ['mean', Infinity],
      ['absCep90', Number.NaN],
      ['absSep90', 'abc'],
      ['mean', 'x'],
    ])('should report %s with the value %o as not a number', (field, value) => {
      expect(errorsOf(row({ [field]: value }))).toEqual([`ShapeMetadata: ${field} must be a number`]);
    });

    it.each([
      ['minResM', 0.01],
      ['maxResM', 8000],
      ['absCep90', 0],
      ['absCep90', 999],
      ['absLep90', 0],
      ['absLep90', 999],
      ['relCep90', 0],
      ['relCep90', 999],
      ['relLep90', 0],
      ['relLep90', 999],
      ['absSep90', 0],
      ['absSep90', 999],
      ['relSep90', 0],
      ['relSep90', 999],
    ])('should accept %s at the edge of the allowed range (%d)', (field, value) => {
      expect(extractRow(row({ [field]: value })).success).toBe(true);
    });

    it.each([
      ['minResM', 0.009],
      ['maxResM', 8000.1],
      ['absCep90', -1],
      ['absLep90', 1000],
      ['relCep90', 1000],
      ['relLep90', -1],
      ['absSep90', -0.5],
      ['absSep90', 1000],
      ['relSep90', -1],
      ['relSep90', 1000],
    ])('should reject %s just outside the allowed range (%d)', (field, value) => {
      const overrides = field === 'maxResM' ? { [field]: value, minResM: 0.5 } : { [field]: value };

      expect(errorsOf(row(overrides))).toEqual([expect.stringMatching(`^ShapeMetadata: ${field} must be between`)]);
    });

    it.each([0, 7])('should accept the part id %d', (id) => {
      expect(extractRow(row({ id }))).toMatchObject({ success: true, data: { partId: id } });
    });

    it.each([-1, 1.5])('should reject the part id %d', (id) => {
      expect(errorsOf(row({ id }))).toEqual(['ShapeMetadata: id must be a non-negative integer']);
    });
  });

  describe('dates', () => {
    it.each(['prodDate', 'dateStart', 'dateEnd'])('should report a missing %s as mandatory', (field) => {
      expect(errorsOf(row({ [field]: undefined }))).toEqual([`ShapeMetadata: ${field} is mandatory`]);
    });

    it.each([{ value: '2025-07-10T00:00:00.000Z' }, { value: new Date('2025-07-10T00:00:00.000Z') }, { value: { year: 2025, month: 7, day: 10 } }])(
      'should accept the date $value',
      ({ value }) => {
        expect(extractRow(row({ prodDate: value }))).toMatchObject({
          success: true,
          data: { productionTimeUTC: '2025-07-10T00:00:00.000Z' },
        });
      }
    );

    it.each([
      { value: 'not a date' },
      { value: 20250710 },
      { value: { year: 2025, month: 7 } },
      { value: { year: 'abc', month: 7, day: 10 } },
      { value: { year: 2025, month: 13, day: 1 } },
      { value: { year: 2025, month: 2, day: 30 } },
      { value: { year: 2025, month: 7, day: 40 } },
      { value: { year: 2025, month: 0, day: 10 } },
    ])('should reject the date $value', ({ value }) => {
      expect(errorsOf(row({ prodDate: value }))).toEqual(['ShapeMetadata: prodDate must be a valid date']);
    });

    it('should accept an imaging end date of today (UTC)', () => {
      expect(extractRow(row({ dateEnd: utcDay(new Date()) })).success).toBe(true);
    });

    it('should reject an imaging end date later than today (UTC)', () => {
      const tomorrow = new Date(Date.now() + 24 * 60 * 60 * 1000);

      expect(errorsOf(row({ dateEnd: utcDay(tomorrow) }))).toEqual(['ShapeMetadata: dateEnd must not be in the future']);
    });
  });

  describe('min and max', () => {
    it.each([
      ['minResM', { minResM: 3, maxResM: 1 }, 'must not be greater than the maximum resolution'],
      ['dateStart', { dateStart: { year: 2025, month: 8, day: 1 } }, 'must not be later than the imaging end date'],
    ])('should reject a row whose %s is greater than its maximum', (field, overrides, message) => {
      expect(errorsOf(row(overrides))).toEqual([`ShapeMetadata: ${field} ${message}`]);
    });

    it('should accept a minimum equal to its maximum', () => {
      const sameDay = { year: 2025, month: 7, day: 8 };

      expect(extractRow(row({ minResM: 1, maxResM: 1, dateStart: sameDay, dateEnd: sameDay })).success).toBe(true);
    });
  });

  describe.each(['sensors', 'countries', 'cities'])('list %s', (field) => {
    it.each([{ value: ' , ' }, { value: ',' }, { value: ',,,' }, { value: 5 }, { value: true }, { value: ['UAV'] }, { value: {} }])(
      'should reject $value',
      ({ value }) => {
        expect(errorsOf(row({ [field]: value }))).toEqual([`ShapeMetadata: ${field} must contain at least one value`]);
      }
    );

    it.each([
      { value: 'bla bla', expected: ['bla bla'] },
      { value: 'A,B', expected: ['A', 'B'] },
      { value: ' A , B ', expected: ['A', 'B'] },
      { value: 'A,', expected: ['A'] },
      { value: ',A,,B,', expected: ['A', 'B'] },
      { value: 'UAV,UAV', expected: ['UAV'] },
      { value: 'A, A ,A', expected: ['A'] },
      { value: 'Texas,Paris,London,Paris,Texas,Texas', expected: ['Texas', 'Paris', 'London'] },
    ])('should split $value into $expected without repeats', ({ value, expected }) => {
      expect(extractRow(row({ [field]: value }))).toMatchObject({ success: true, data: { [field]: expected } });
    });
  });

  describe.each(['sensors', 'countries'])('mandatory list %s', (field) => {
    it.each([{ value: undefined }, { value: null }])('should report $value as mandatory', ({ value }) => {
      expect(errorsOf(row({ [field]: value }))).toEqual([`ShapeMetadata: ${field} is mandatory`]);
    });

    it.each([{ value: '' }, { value: '   ' }])('should reject the blank value "$value"', ({ value }) => {
      expect(errorsOf(row({ [field]: value }))).toEqual([`ShapeMetadata: ${field} must contain at least one value`]);
    });
  });
});

describe('extractShapeMetadataRows', () => {
  it('should read every row', () => {
    const result = extractShapeMetadataRows([row({ id: 1 }), row({ id: 2 })].map(feature));

    expect(result.success && result.data.map((part) => part.partId)).toEqual([1, 2]);
  });

  it('should report the errors of every invalid row with its row number', () => {
    expect(extractShapeMetadataRows([row({ prodID: '' }), row(), row({ minResM: undefined })].map(feature))).toEqual({
      success: false,
      errors: ['ShapeMetadata row 1: prodID is mandatory', 'ShapeMetadata row 3: minResM is mandatory'],
    });
  });

  it('should read the footprint of every part from its polygon', () => {
    const result = extractShapeMetadataRows([row({ id: 1 })].map(feature));

    expect(result.success && result.data[0]?.footprint).toEqual(POLYGON);
  });

  it('should reject a part whose footprint is a MultiPolygon, a part is a single Polygon', () => {
    expect(extractShapeMetadataRows([{ geometry: { type: 'MultiPolygon', coordinates: [POLYGON.coordinates] }, properties: row() }])).toMatchObject({
      success: false,
      errors: expect.arrayContaining(['ShapeMetadata row 1: geometry.type Invalid literal value, expected "Polygon"']) as unknown,
    });
  });

  it('should reject a part whose footprint is not a Polygon', () => {
    expect(extractShapeMetadataRows([{ geometry: { type: 'Point', coordinates: [2.33, 48.85] }, properties: row() }])).toMatchObject({
      success: false,
      errors: expect.arrayContaining(['ShapeMetadata row 1: geometry.type Invalid literal value, expected "Polygon"']) as unknown,
    });
  });

  it('should report the mandatory attributes of a part without attributes', () => {
    expect(extractShapeMetadataRows([feature(null)])).toMatchObject({
      success: false,
      errors: expect.arrayContaining(['ShapeMetadata row 1: id is mandatory', 'ShapeMetadata row 1: prodID is mandatory']) as unknown,
    });
  });

  it('should reject an empty list of rows', () => {
    expect(extractShapeMetadataRows([])).toEqual({ success: false, errors: ['ShapeMetadata: must contain at least one row'] });
  });

  it('should accept rows whose prodID is the prodID of the Product', () => {
    expect(extractShapeMetadataRows([row({ id: 1 }), row({ id: 2 })].map(feature), 'PRD').success).toBe(true);
  });

  it('should reject a row whose prodID is not the prodID of the Product', () => {
    expect(extractShapeMetadataRows([row({ id: 1 }), row({ id: 2, prodID: 'OTHER' })].map(feature), 'PRD')).toEqual({
      success: false,
      errors: ['ShapeMetadata row 2: prodID must be PRD, the prodID of the Product'],
    });
  });
});

const productRow = (overrides: Record<string, unknown> = {}): Record<string, unknown> => ({
  prodID: 'PRD',
  prodName: 'sample',
  srsId: '4326',
  srsName: 'WGS84GEO',
  producer: 'ACME',
  prodSys: 'sys',
  prodVer: '1',
  tilesVer: '1.0',
  prodDate: { year: 2025, month: 7, day: 10 },
  dateStart: { year: 2025, month: 7, day: 6 },
  dateEnd: { year: 2025, month: 7, day: 8 },
  minResM: 0.5,
  maxResM: 1,
  absCep90: 2.5,
  absLep90: 3,
  sensors: 'UAV, OTHER, UAV',
  ...overrides,
});

const productErrorsOf = (properties: Record<string, unknown>): string[] => {
  const result = extractProductShapefileRow(feature(properties));
  return result.success ? [] : result.errors;
};

describe('extractProductShapefileRow', () => {
  it('should read the product attributes and the summary of its parts', () => {
    expect(extractProductShapefileRow(feature(productRow({ absSep90: 4, relCep90: 1, relLep90: 1.5, relSep90: 2 })))).toEqual({
      success: true,
      data: {
        productId: 'PRD',
        productName: 'sample',
        srsId: '4326',
        srsName: 'WGS84GEO',
        producerName: 'ACME',
        productionSystem: 'sys',
        productionSystemVersion: '1',
        tilesVersion: '1.0',
        productionTimeUTC: '2025-07-10T00:00:00.000Z',
        imagingTimeBeginUTC: '2025-07-06T00:00:00.000Z',
        imagingTimeEndUTC: '2025-07-08T00:00:00.000Z',
        minResolutionMeter: 0.5,
        maxResolutionMeter: 1,
        maxAbsoluteAccuracyCEP90: 2.5,
        maxAbsoluteAccuracyLEP90: 3,
        maxAbsoluteAccuracySEP90: 4,
        maxRelativeAccuracyCEP90: 1,
        maxRelativeAccuracyLEP90: 1.5,
        maxRelativeAccuracySEP90: 2,
        sensors: ['UAV', 'OTHER'],
        footprint: POLYGON,
      },
    });
  });

  it('should report every mandatory attribute of an empty Product', () => {
    const mandatory = ['prodID', 'prodName', 'srsId', 'srsName', 'producer', 'prodSys', 'prodVer', 'tilesVer', 'prodDate', 'dateStart', 'dateEnd'];

    expect(productErrorsOf({})).toEqual(
      [...mandatory, 'minResM', 'maxResM', 'absCep90', 'absLep90', 'sensors'].map((column) => `Product: ${column} is mandatory`)
    );
  });

  it('should collapse repeated whitespace in the product name', () => {
    expect(extractProductShapefileRow(feature(productRow({ prodName: ' sample \t  north ' })))).toMatchObject({
      success: true,
      data: { productName: 'sample north' },
    });
  });

  it('should accept a Product whose footprint is a MultiPolygon', () => {
    expect(
      extractProductShapefileRow({ geometry: { type: 'MultiPolygon', coordinates: [POLYGON.coordinates] }, properties: productRow() })
    ).toMatchObject({
      success: true,
      data: { footprint: { type: 'MultiPolygon' } },
    });
  });

  it('should reject a Product whose footprint is neither a Polygon nor a MultiPolygon', () => {
    expect(extractProductShapefileRow({ geometry: { type: 'Point', coordinates: [2.33, 48.85] }, properties: productRow() })).toMatchObject({
      success: false,
      errors: [expect.stringMatching(/^Product: geometry/)],
    });
  });

  it.each(['EPSG:4326', '99999'])('should reject the srsId %o', (srsId) => {
    expect(productErrorsOf(productRow({ srsId }))).toEqual(['Product: srsId must be a valid EPSG code']);
  });

  it('should reject a production system version longer than 20 characters', () => {
    expect(productErrorsOf(productRow({ prodVer: '1'.repeat(21) }))).toEqual([expect.stringMatching(/^Product: prodVer /)]);
  });

  it.each(['0.9', '1', 'latest'])('should reject the tilesVer %o', (tilesVer) => {
    expect(productErrorsOf(productRow({ tilesVer }))).toEqual(['Product: tilesVer must be a 3D Tiles version of 1.0 or above']);
  });

  it('should reject a summary whose minimum resolution is greater than its maximum', () => {
    expect(productErrorsOf(productRow({ minResM: 3, maxResM: 1 }))).toEqual(['Product: minResM must not be greater than the maximum resolution']);
  });
});
