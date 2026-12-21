import assert from 'node:assert/strict';
import test from 'node:test';
import { formatCurrencyINR, formatDateKolkata, formatLabel, formatTimeKolkata } from './formatters.js';

test('calendar dates are formatted in Asia/Kolkata without shifting the day', () => {
  assert.match(formatDateKolkata('2026-12-21'), /21 December 2026/);
});

test('server cutoff instants display as the expected local time', () => {
  assert.match(formatTimeKolkata('2026-12-21T15:30:00.000Z'), /9:00\s?pm/i);
});

test('billing amounts use INR and enum labels are readable', () => {
  assert.match(formatCurrencyINR(1234.5), /₹.*1,234\.50/);
  assert.equal(formatLabel('not_served'), 'Not Served');
});
