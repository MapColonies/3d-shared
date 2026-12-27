import { describe, it, expectTypeOf } from 'vitest';
import type { STAGE_TYPES } from '../../src/constants/core';
import type { Stages3D } from '../../src/types';

describe('Stages3D', () => {
  it('should make a finalize worker check that the stage has a tilesetPath, since a delete job has none', () => {
    expectTypeOf<Stages3D[typeof STAGE_TYPES.finalize]['data']['tilesetPath']>().toEqualTypeOf<string | undefined>();
  });

  it('should fit the stage data of the Jobnik SDK', () => {
    expectTypeOf<Stages3D[typeof STAGE_TYPES.finalize]['data']>().toExtend<Record<string, unknown>>();
  });
});
