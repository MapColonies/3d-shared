import { describe, it, expect } from 'vitest';
import { pickEnum, pickFields } from '../../src/utils/helpers';
import { shapeMetadataProductFields } from '../../src/schemas/ingestion';

describe('pickEnum', () => {
  const source = { first: 'a', second: 'b', third: 'c' } as const;

  it('should pick only the requested keys', () => {
    expect(pickEnum(source, ['first', 'third'])).toEqual({ first: 'a', third: 'c' });
  });

  it('should return an empty object when no keys are requested', () => {
    expect(pickEnum(source, [])).toEqual({});
  });

  it('should preserve the original values', () => {
    const picked = pickEnum(source, ['second']);

    expect(picked.second).toBe('b');
  });
});

describe('pickFields', () => {
  it('should keep only the fields of the group', () => {
    const source = { productId: 'PRD', productName: 'sample', partId: 3, cities: ['Sample'] };

    expect(pickFields(source, { productId: true, productName: true })).toEqual({ productId: 'PRD', productName: 'sample' });
  });

  it('should pick a group by its field names', () => {
    expect(Object.keys(pickFields({ productId: 'PRD', partId: 3 }, shapeMetadataProductFields))).toEqual(Object.keys(shapeMetadataProductFields));
  });
});
