import { describe, it, expect } from 'vitest';
import { simplifyProductName } from '../../src/utils/productName';

describe('simplifyProductName', () => {
  it.each([
    ['sample', 'sample'],
    ['  sample  north ', 'sample north'],
    ['    aaa    ffgf dsv  dsv      r    ', 'aaa ffgf dsv dsv r'],
    ['sample\tnorth', 'sample\tnorth'],
  ])('should simplify the product name %o', (value, simplified) => {
    expect(simplifyProductName(value)).toBe(simplified);
  });
});
