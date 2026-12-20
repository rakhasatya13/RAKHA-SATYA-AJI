export interface ElapsedDuration {
  years: number;
  months: number;
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  totalDays: number;
  totalHours: number;
  totalMinutes: number;
  isFuture: boolean;
}

export interface CountdownTarget {
  targetDate: Date;
  targetIso: string;
  daysLeft: number;
  hoursLeft: number;
  minutesLeft: number;
  secondsLeft: number;
  nthCount: number;
}

const INDONESIAN_MONTHS = [
  'Januari',
  'Februari',
  'Maret',
  'April',
  'Mei',
  'Juni',
  'Juli',
  'Agustus',
  'September',
  'Oktober',
  'November',
  'Desember',
];

export function parseLocalDate(isoDate: string): Date {
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(isoDate.trim());
  if (!match) {
    return new Date(2025, 7, 31, 0, 0, 0, 0);
  }
  const year = Number(match[1]);
  const month = Number(match[2]) - 1;
  const day = Number(match[3]);
  return new Date(year, month, day, 0, 0, 0, 0);
}

export function toIsoDate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function daysInMonth(year: number, monthIndex: number): number {
  return new Date(year, monthIndex + 1, 0).getDate();
}

export function clampedDate(year: number, monthIndex: number, anchorDay: number): Date {
  const maxDay = daysInMonth(year, monthIndex);
  return new Date(year, monthIndex, Math.min(anchorDay, maxDay), 0, 0, 0, 0);
}

export function formatIndonesianDate(isoDate: string): string {
  const parsed = parseLocalDate(isoDate);
  const day = parsed.getDate();
  const month = INDONESIAN_MONTHS[parsed.getMonth()];
  const year = parsed.getFullYear();
  return `${day} ${month} ${year}`;
}

export function formatNumberId(value: number): string {
  return value.toLocaleString('id-ID');
}

export function calculateElapsed(startDateIso: string, now: Date): ElapsedDuration {
  const start = parseLocalDate(startDateIso);
  const diffMs = now.getTime() - start.getTime();

  if (diffMs < 0) {
    const absMs = Math.abs(diffMs);
    const totalSeconds = Math.floor(absMs / 1000);
    const totalDays = Math.floor(totalSeconds / 86400);
    return {
      years: 0,
      months: 0,
      days: totalDays,
      hours: Math.floor((totalSeconds % 86400) / 3600),
      minutes: Math.floor((totalSeconds % 3600) / 60),
      seconds: totalSeconds % 60,
      totalDays,
      totalHours: Math.floor(totalSeconds / 3600),
      totalMinutes: Math.floor(totalSeconds / 60),
      isFuture: true,
    };
  }

  let years = now.getFullYear() - start.getFullYear();
  let months = now.getMonth() - start.getMonth();
  let days = now.getDate() - start.getDate();
  const anchorDay = start.getDate();

  if (days < 0) {
    months -= 1;
    const prevMonthYear = now.getMonth() === 0 ? now.getFullYear() - 1 : now.getFullYear();
    const prevMonthIndex = now.getMonth() === 0 ? 11 : now.getMonth() - 1;
    const prevMax = daysInMonth(prevMonthYear, prevMonthIndex);
    const effectiveAnchor = Math.min(anchorDay, prevMax);
    days = prevMax - effectiveAnchor + now.getDate();
  }

  if (months < 0) {
    years -= 1;
    months += 12;
  }

  if (years < 0) {
    years = 0;
  }

  const totalSeconds = Math.floor(diffMs / 1000);
  const totalMinutes = Math.floor(totalSeconds / 60);
  const totalHours = Math.floor(totalMinutes / 60);
  const totalDays = Math.floor(totalHours / 24);

  return {
    years,
    months,
    days,
    hours: now.getHours(),
    minutes: now.getMinutes(),
    seconds: now.getSeconds(),
    totalDays,
    totalHours,
    totalMinutes,
    isFuture: false,
  };
}

function splitDiffMs(diffMs: number): {
  daysLeft: number;
  hoursLeft: number;
  minutesLeft: number;
  secondsLeft: number;
} {
  const safeMs = Math.max(0, diffMs);
  const totalSeconds = Math.floor(safeMs / 1000);
  const daysLeft = Math.floor(totalSeconds / 86400);
  const hoursLeft = Math.floor((totalSeconds % 86400) / 3600);
  const minutesLeft = Math.floor((totalSeconds % 3600) / 60);
  const secondsLeft = totalSeconds % 60;
  return { daysLeft, hoursLeft, minutesLeft, secondsLeft };
}

export function calculateNextAnniversary(startDateIso: string, now: Date): CountdownTarget {
  const start = parseLocalDate(startDateIso);
  const anchorMonth = start.getMonth();
  const anchorDay = start.getDate();

  let targetYear = Math.max(now.getFullYear(), start.getFullYear() + 1);
  let target = clampedDate(targetYear, anchorMonth, anchorDay);

  if (target.getTime() <= now.getTime()) {
    targetYear += 1;
    target = clampedDate(targetYear, anchorMonth, anchorDay);
  }

  const nthCount = Math.max(1, targetYear - start.getFullYear());
  const parts = splitDiffMs(target.getTime() - now.getTime());

  return {
    targetDate: target,
    targetIso: toIsoDate(target),
    nthCount,
    ...parts,
  };
}

export function calculateNextMonthiversary(startDateIso: string, now: Date): CountdownTarget {
  const start = parseLocalDate(startDateIso);
  const anchorDay = start.getDate();

  let step = 1;
  while (step < 1200) {
    const rawMonth = start.getMonth() + step;
    const targetYear = start.getFullYear() + Math.floor(rawMonth / 12);
    const targetMonth = rawMonth % 12;
    const candidate = clampedDate(targetYear, targetMonth, anchorDay);
    if (candidate.getTime() > now.getTime()) {
      const parts = splitDiffMs(candidate.getTime() - now.getTime());
      return {
        targetDate: candidate,
        targetIso: toIsoDate(candidate),
        nthCount: step,
        ...parts,
      };
    }
    step += 1;
  }

  const fallback = clampedDate(now.getFullYear(), now.getMonth() + 1, anchorDay);
  return {
    targetDate: fallback,
    targetIso: toIsoDate(fallback),
    nthCount: 1,
    ...splitDiffMs(fallback.getTime() - now.getTime()),
  };
}

export interface MilestoneItem {
  label: string;
  targetIso: string;
  daysTotal: number;
  reached: boolean;
}

export function buildMilestones(startDateIso: string, now: Date): MilestoneItem[] {
  const start = parseLocalDate(startDateIso);
  const dayOffsets = [
    { label: 'Hari Pertama', days: 0 },
    { label: '100 Hari Bersama', days: 100 },
    { label: '200 Hari Bersama', days: 200 },
    { label: '1 Tahun Jadian', days: 365 },
    { label: '500 Hari Bersama', days: 500 },
    { label: '2 Tahun Jadian', days: 730 },
  ];

  return dayOffsets.map((item) => {
    const target =
      item.days === 365
        ? clampedDate(start.getFullYear() + 1, start.getMonth(), start.getDate())
        : item.days === 730
          ? clampedDate(start.getFullYear() + 2, start.getMonth(), start.getDate())
          : new Date(start.getFullYear(), start.getMonth(), start.getDate() + item.days, 0, 0, 0, 0);

    return {
      label: item.label,
      targetIso: toIsoDate(target),
      daysTotal: item.days,
      reached: now.getTime() >= target.getTime(),
    };
  });
}
