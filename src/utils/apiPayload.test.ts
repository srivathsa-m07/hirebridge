import { describe, it, expect } from 'vitest';
import { getApiPayload, getApiPayloadArray } from './apiPayload';

describe('apiPayload', () => {
  it('extracts data from success envelope', () => {
    const res = { data: { success: true, data: { id: '1', name: 'Test' } } };
    expect(getApiPayload<{ id: string }>(res)).toEqual({ id: '1', name: 'Test' });
  });

  it('returns array from envelope', () => {
    const res = { data: { success: true, data: [{ id: 'a' }, { id: 'b' }] } };
    expect(getApiPayloadArray<{ id: string }>(res)).toHaveLength(2);
  });

  it('falls back to empty array when missing', () => {
    expect(getApiPayloadArray({ data: {} })).toEqual([]);
  });
});
