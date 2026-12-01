import { describe, it, expect } from 'vitest';
import { ingestionJobUserMetadataSchema, partsSummarySchema } from '../../src/schemas/jobnik';

const summary = {
  imagingTimeBeginUTC: '2025-01-01T00:00:00.000Z',
  imagingTimeEndUTC: '2025-02-01T00:00:00.000Z',
  minResolutionMeter: 0.5,
  maxResolutionMeter: 2,
  maxAbsoluteAccuracyCEP90: 3,
  maxAbsoluteAccuracyLEP90: 4,
  maxAbsoluteAccuracySEP90: null,
  maxRelativeAccuracyCEP90: null,
  maxRelativeAccuracyLEP90: null,
  maxRelativeAccuracySEP90: null,
  sensors: ['UAV', 'OTHER'],
  countries: ['Israel'],
};

describe('partsSummarySchema', () => {
  it('should accept a summary of the parts', () => {
    expect(partsSummarySchema.safeParse(summary).success).toBe(true);
  });

  it.each(['imagingTimeBeginUTC', 'minResolutionMeter', 'maxAbsoluteAccuracyCEP90', 'sensors', 'countries'])(
    'should reject a summary without %s',
    (field) => {
      const { [field as keyof typeof summary]: _omitted, ...rest } = summary;

      expect(partsSummarySchema.safeParse(rest).success).toBe(false);
    }
  );

  it('should reject fields that are not aggregated from the parts', () => {
    expect(partsSummarySchema.safeParse({ ...summary, productName: 'afula' }).success).toBe(false);
  });
});

describe('ingestionJobUserMetadataSchema', () => {
  it('should accept a job before insert-parts saved the summary', () => {
    expect(ingestionJobUserMetadataSchema.safeParse({}).success).toBe(true);
  });

  it('should accept a job with the parts summary', () => {
    expect(ingestionJobUserMetadataSchema.parse({ partsSummary: summary }).partsSummary).toEqual(summary);
  });
});
