import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateElapsed,
  calculateNextAnniversary,
  calculateNextMonthiversary,
  formatIndonesianDate,
  buildMilestones,
} from './loveTime';

test('formats Indonesian date cleanly', () => {
  assert.equal(formatIndonesianDate('2025-08-31'), '31 Agustus 2025');
  assert.equal(formatIndonesianDate('2026-02-14'), '14 Februari 2026');
});

test('calculates exact elapsed time from 31 Agustus 2025 to 20 Desember 2026', () => {
  const now = new Date(2026, 11, 20, 14, 30, 15, 0); // 20 Dec 2026 14:30:15
  const elapsed = calculateElapsed('2025-08-31', now);
  assert.equal(elapsed.isFuture, false);
  assert.equal(elapsed.years, 1);
  assert.equal(elapsed.months, 3);
  assert.equal(elapsed.days, 20);
  assert.equal(elapsed.hours, 14);
  assert.equal(elapsed.minutes, 30);
  assert.equal(elapsed.seconds, 15);
  assert.equal(elapsed.totalDays, 476);
});

test('handles future start dates safely', () => {
  const now = new Date(2025, 7, 25, 0, 0, 0, 0);
  const elapsed = calculateElapsed('2025-08-31', now);
  assert.equal(elapsed.isFuture, true);
  assert.equal(elapsed.totalDays, 6);
});

test('calculates next annual anniversary countdown accurately', () => {
  const now = new Date(2026, 11, 20, 0, 0, 0, 0);
  const nextAnniv = calculateNextAnniversary('2025-08-31', now);
  assert.equal(nextAnniv.targetIso, '2027-08-31');
  assert.equal(nextAnniv.nthCount, 2);
  assert.equal(nextAnniv.daysLeft, 254);
});

test('clamps monthiversary cleanly on shorter months like February', () => {
  const nowInJan = new Date(2026, 0, 31, 12, 0, 0, 0);
  const nextMonth = calculateNextMonthiversary('2025-08-31', nowInJan);
  assert.equal(nextMonth.targetIso, '2026-02-28');
  assert.equal(nextMonth.nthCount, 6);
  assert.equal(nextMonth.daysLeft, 27);
  assert.equal(nextMonth.hoursLeft, 12);
});

test('builds relationship milestones with reached state', () => {
  const now = new Date(2026, 11, 20, 0, 0, 0, 0);
  const milestones = buildMilestones('2025-08-31', now);
  assert.equal(milestones[0].reached, true); // Hari Pertama
  assert.equal(milestones[1].reached, true); // 100 Hari
  assert.equal(milestones[3].reached, true); // 1 Tahun
  assert.equal(milestones[4].reached, false); // 500 Hari (2027-01-13)
  assert.equal(milestones[5].reached, false); // 2 Tahun (2027-08-31)
});
