import { describe, it, expect } from 'vitest';
import { toPartsLayerName } from '../../src/utils';

describe('toPartsLayerName', () => {
  it('should prefix the modelId so the WFS type name starts with a letter', () => {
    expect(toPartsLayerName('0b2f7f8e-4c8e-4f7c-9a52-6a1f3c2d9e10')).toBe('parts_0b2f7f8e-4c8e-4f7c-9a52-6a1f3c2d9e10');
  });
});
