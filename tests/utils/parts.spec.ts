import { describe, it, expect } from 'vitest';
import { toPartsLayerName } from '../../src/utils';

describe('toPartsLayerName', () => {
  it('should name the WFS layer after the productId and the productVersion', () => {
    expect(toPartsLayerName('SAMPLE_3D', 2)).toBe('parts_SAMPLE_3D_v2');
  });
});
