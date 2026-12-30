import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { SuspendDto } from './suspend.dto';

const check = (reason: unknown) => validate(plainToInstance(SuspendDto, { reason }));

describe('SuspendDto', () => {
  it('accepts a reason with enough text', async () => {
    expect(await check('Wrong temperature range')).toHaveLength(0);
  });

  it('rejects a missing, blank or too short reason', async () => {
    expect(await check(undefined)).not.toHaveLength(0);
    expect(await check('     ')).not.toHaveLength(0);
    expect(await check('abc')).not.toHaveLength(0);
  });

  it('rejects a reason over 500 characters', async () => {
    expect(await check('x'.repeat(501))).not.toHaveLength(0);
  });
});
