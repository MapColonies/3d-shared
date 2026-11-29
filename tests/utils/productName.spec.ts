import { describe, it, expect } from 'vitest';
import { simplifyProductName } from '../../src/utils/productName';

describe('simplifyProductName', () => {
  it.each([
    ['afula', 'afula'],
    ['  afula  north ', 'afula north'],
    ['    aaa    ffgf dsv  dsv      r    ', 'aaa ffgf dsv dsv r'],
    ['afula\tnorth', 'afula\tnorth'],
  ])('should simplify the product name %o', (value, simplified) => {
    expect(simplifyProductName(value)).toBe(simplified);
  });
});
