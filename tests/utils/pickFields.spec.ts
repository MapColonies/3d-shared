import { describe, it, expect } from 'vitest';
import { pickFields } from '../../src/utils/pickFields';
import { shapeMetadataProductFields } from '../../src/schemas/core';

describe('pickFields', () => {
  it('should keep only the fields of the group', () => {
    const source = { productId: 'PRD', productName: 'sample', partId: 3, cities: ['Sample'] };

    expect(pickFields(source, { productId: true, productName: true })).toEqual({ productId: 'PRD', productName: 'sample' });
  });

  it('should pick a group by its field names', () => {
    expect(Object.keys(pickFields({ productId: 'PRD', partId: 3 }, shapeMetadataProductFields))).toEqual(Object.keys(shapeMetadataProductFields));
  });
});
