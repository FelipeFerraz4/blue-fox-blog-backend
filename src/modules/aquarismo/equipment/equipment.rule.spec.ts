import { AquarismoSizingUnit } from '@prisma/client';
import { recommendedFor } from './equipment.service';

describe('recommendedFor (sizing rules)', () => {
  const rule = (sizingUnit: AquarismoSizingUnit, sizingMin: number | null, sizingMax: number | null) => ({ sizingUnit, sizingMin, sizingMax });

  it('sizes a heater in watts', () => {
    expect(recommendedFor(rule(AquarismoSizingUnit.WATTS_PER_LITER, 0.5, 1), 100)).toEqual({ volumeL: 100, min: 50, max: 100, unit: 'W' });
  });

  it('sizes a filter or pump in litres per hour', () => {
    expect(recommendedFor(rule(AquarismoSizingUnit.TURNOVER_PER_HOUR, 5, 10), 200)).toEqual({ volumeL: 200, min: 1000, max: 2000, unit: 'L/h' });
  });

  it('sizes the stand by the weight of the set-up tank, in kg', () => {
    expect(recommendedFor(rule(AquarismoSizingUnit.KG_PER_LITER, 1.3, 1.5), 100)).toEqual({ volumeL: 100, min: 130, max: 150, unit: 'kg' });
    expect(recommendedFor(rule(AquarismoSizingUnit.KG_PER_LITER, 1.3, 1.5), 40)).toEqual({ volumeL: 40, min: 52, max: 60, unit: 'kg' });
  });

  it('has no recommendation when the equipment is not sized by volume', () => {
    expect(recommendedFor(rule(AquarismoSizingUnit.NONE, null, null), 100)).toBeNull();
  });
});
