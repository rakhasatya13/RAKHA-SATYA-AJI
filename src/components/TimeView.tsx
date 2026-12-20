import { useEffect, useState } from 'react';
import type { FC, FormEvent } from 'react';
import { Check } from 'lucide-react';
import type { CoupleProfile } from '../types';
import {
  buildMilestones,
  calculateElapsed,
  calculateNextAnniversary,
  calculateNextMonthiversary,
  formatIndonesianDate,
  formatNumberId,
} from '../utils/loveTime';

interface TimeViewProps {
  profile: CoupleProfile;
  now: Date;
  onUpdateProfile: (next: CoupleProfile) => void;
}

export const TimeView: FC<TimeViewProps> = ({ profile, now, onUpdateProfile }) => {
  const elapsed = calculateElapsed(profile.anniversaryDate, now);
  const nextMonth = calculateNextMonthiversary(profile.anniversaryDate, now);
  const nextAnniv = calculateNextAnniversary(profile.anniversaryDate, now);
  const milestones = buildMilestones(profile.anniversaryDate, now);

  const [partnerOne, setPartnerOne] = useState(profile.partnerOne);
  const [partnerTwo, setPartnerTwo] = useState(profile.partnerTwo);
  const [anniversaryDate, setAnniversaryDate] = useState(profile.anniversaryDate);
  const [dailyPromise, setDailyPromise] = useState(profile.dailyPromise);
  const [savedNotice, setSavedNotice] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    setPartnerOne(profile.partnerOne);
    setPartnerTwo(profile.partnerTwo);
    setAnniversaryDate(profile.anniversaryDate);
    setDailyPromise(profile.dailyPromise);
  }, [profile]);

  const handleSave = (e: FormEvent) => {
    e.preventDefault();
    if (!partnerOne.trim() || !partnerTwo.trim()) {
      setErrorMsg('Nama panggilan kalian berdua tidak boleh kosong.');
      return;
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(anniversaryDate)) {
      setErrorMsg('Format tanggal jadian tidak valid.');
      return;
    }

    onUpdateProfile({
      ...profile,
      partnerOne: partnerOne.trim(),
      partnerTwo: partnerTwo.trim(),
      anniversaryDate,
      dailyPromise: dailyPromise.trim() || profile.dailyPromise,
    });
    setErrorMsg('');
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 2600);
  };

  return (
    <div className="animate-view-enter mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-12 lg:px-8">
      {/* Page Title */}
      <div className="border-b border-blush-border pb-6">
        <p className="text-xs font-medium text-rose-accent">
          Sejak {formatIndonesianDate(profile.anniversaryDate)}
        </p>
        <h1 className="font-display mt-1 text-3xl font-normal text-rose-ink sm:text-4xl">
          Waktu berjalan untuk {profile.partnerOne} &amp; {profile.partnerTwo}
        </h1>
        <p className="mt-2 max-w-[60ch] text-sm text-rose-muted">
          Setiap detik yang kita lewati bersama tercatat rapi di sini, lengkap dengan hitung mundur menuju perayaan berikutnya.
        </p>
      </div>

      {/* Live Elapsed Time Counter */}
      <section className="mt-8 rounded-2xl border border-blush-border bg-white p-6 sm:p-10">
        <p className="text-center text-xs font-medium text-rose-accent sm:text-sm">
          {elapsed.isFuture ? 'Menuju hari pertama jadian' : 'Lama kita bersama hingga detik ini'}
        </p>

        <div
          data-testid="elapsed-counter"
          className="mt-6 grid grid-cols-3 gap-4 sm:grid-cols-6 sm:gap-6"
        >
          {[
            { value: elapsed.years, label: 'Tahun' },
            { value: elapsed.months, label: 'Bulan' },
            { value: elapsed.days, label: 'Hari' },
            { value: String(elapsed.hours).padStart(2, '0'), label: 'Jam' },
            { value: String(elapsed.minutes).padStart(2, '0'), label: 'Menit' },
            { value: String(elapsed.seconds).padStart(2, '0'), label: 'Detik' },
          ].map((item) => (
            <div key={item.label} className="text-center">
              <p className="font-display text-3xl font-normal text-rose-ink tabular-nums sm:text-5xl">
                {item.value}
              </p>
              <p className="mt-1.5 text-xs text-rose-muted sm:text-sm">
                {item.label}
              </p>
            </div>
          ))}
        </div>

        <div className="mt-8 grid grid-cols-1 gap-4 border-t border-blush-border pt-6 text-center sm:grid-cols-3">
          <p className="text-xs text-rose-muted sm:text-sm">
            Total{' '}
            <strong className="font-semibold text-rose-ink tabular-nums">
              {formatNumberId(elapsed.totalDays)}
            </strong>{' '}
            hari
          </p>
          <p className="text-xs text-rose-muted sm:text-sm">
            Total{' '}
            <strong className="font-semibold text-rose-ink tabular-nums">
              {formatNumberId(elapsed.totalHours)}
            </strong>{' '}
            jam
          </p>
          <p className="text-xs text-rose-muted sm:text-sm">
            Total{' '}
            <strong className="font-semibold text-rose-ink tabular-nums">
              {formatNumberId(elapsed.totalMinutes)}
            </strong>{' '}
            menit
          </p>
        </div>
      </section>

      {/* Two Countdown Cards */}
      <section className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2">
        <div className="rounded-2xl border border-blush-border bg-blush-soft/75 p-6 sm:p-8">
          <p className="text-xs font-medium text-rose-accent">
            Hitung mundur bulanan
          </p>
          <h2 className="font-display mt-1.5 text-2xl font-normal text-rose-ink">
            Monthiversary ke-{nextMonth.nthCount}
          </h2>
          <p className="mt-1 text-xs text-rose-muted">
            {formatIndonesianDate(nextMonth.targetIso)}
          </p>

          <div className="mt-6 grid grid-cols-4 gap-3">
            {[
              { val: nextMonth.daysLeft, lbl: 'Hari' },
              { val: String(nextMonth.hoursLeft).padStart(2, '0'), lbl: 'Jam' },
              { val: String(nextMonth.minutesLeft).padStart(2, '0'), lbl: 'Menit' },
              { val: String(nextMonth.secondsLeft).padStart(2, '0'), lbl: 'Detik' },
            ].map((u) => (
              <div key={u.lbl}>
                <p className="font-display text-2xl text-rose-ink tabular-nums sm:text-3xl">
                  {u.val}
                </p>
                <p className="mt-0.5 text-xs text-rose-muted">{u.lbl}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-blush-border bg-blush-soft/75 p-6 sm:p-8">
          <p className="text-xs font-medium text-rose-accent">
            Hitung mundur tahunan
          </p>
          <h2 className="font-display mt-1.5 text-2xl font-normal text-rose-ink">
            Anniversary ke-{nextAnniv.nthCount}
          </h2>
          <p className="mt-1 text-xs text-rose-muted">
            {formatIndonesianDate(nextAnniv.targetIso)}
          </p>

          <div className="mt-6 grid grid-cols-4 gap-3">
            {[
              { val: nextAnniv.daysLeft, lbl: 'Hari' },
              { val: String(nextAnniv.hoursLeft).padStart(2, '0'), lbl: 'Jam' },
              { val: String(nextAnniv.minutesLeft).padStart(2, '0'), lbl: 'Menit' },
              { val: String(nextAnniv.secondsLeft).padStart(2, '0'), lbl: 'Detik' },
            ].map((u) => (
              <div key={u.lbl}>
                <p className="font-display text-2xl text-rose-ink tabular-nums sm:text-3xl">
                  {u.val}
                </p>
                <p className="mt-0.5 text-xs text-rose-muted">{u.lbl}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Milestones & Settings */}
      <section className="mt-12 grid grid-cols-1 gap-10 border-t border-blush-border pt-10 lg:grid-cols-12">
        {/* Milestones */}
        <div className="lg:col-span-6">
          <h2 className="font-display text-2xl font-normal text-rose-ink">
            Penanda hari penting
          </h2>
          <p className="mt-1 text-xs text-rose-muted">
            Jejak tanggal bermakna sejak {formatIndonesianDate(profile.anniversaryDate)}.
          </p>

          <ul className="mt-6 divide-y divide-blush-border/80">
            {milestones.map((ms) => (
              <li
                key={ms.label}
                className="flex items-center justify-between gap-4 py-3.5"
              >
                <div>
                  <p className={`text-sm font-medium ${ms.reached ? 'text-rose-ink' : 'text-rose-muted'}`}>
                    {ms.label}
                  </p>
                  <p className="text-xs text-rose-muted tabular-nums">
                    {formatIndonesianDate(ms.targetIso)}
                  </p>
                </div>

                <span className={`inline-flex items-center gap-1.5 text-xs font-medium whitespace-nowrap ${ms.reached ? 'text-rose-accent' : 'text-rose-muted'}`}>
                  {ms.reached && <Check size={14} />}
                  {ms.reached ? 'Terlewati' : 'Menuju tanggal'}
                </span>
              </li>
            ))}
          </ul>
        </div>

        {/* Editable Couple Settings */}
        <div className="lg:col-span-6">
          <form
            onSubmit={handleSave}
            className="rounded-2xl border border-blush-border bg-white p-6 sm:p-7"
          >
            <h2 className="font-display text-xl font-normal text-rose-ink">
              Ubah detail kisah kita
            </h2>
            <p className="mt-1 text-xs text-rose-muted">
              Perubahan tersimpan otomatis di peramban ini.
            </p>

            <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="partner-one" className="mb-1.5 block text-xs font-medium text-rose-ink">
                  Nama Kamu
                </label>
                <input
                  id="partner-one"
                  type="text"
                  value={partnerOne}
                  onChange={(e) => setPartnerOne(e.target.value)}
                  className="w-full rounded-lg border border-blush-border bg-blush-canvas px-3.5 py-2.5 text-sm text-rose-ink outline-none focus:border-rose-accent"
                />
              </div>

              <div>
                <label htmlFor="partner-two" className="mb-1.5 block text-xs font-medium text-rose-ink">
                  Nama Pasangan
                </label>
                <input
                  id="partner-two"
                  type="text"
                  value={partnerTwo}
                  onChange={(e) => setPartnerTwo(e.target.value)}
                  className="w-full rounded-lg border border-blush-border bg-blush-canvas px-3.5 py-2.5 text-sm text-rose-ink outline-none focus:border-rose-accent"
                />
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="anniv-date" className="mb-1.5 block text-xs font-medium text-rose-ink">
                  Tanggal Jadian
                </label>
                <input
                  id="anniv-date"
                  type="date"
                  value={anniversaryDate}
                  onChange={(e) => setAnniversaryDate(e.target.value)}
                  className="w-full rounded-lg border border-blush-border bg-blush-canvas px-3.5 py-2.5 text-sm text-rose-ink tabular-nums outline-none focus:border-rose-accent"
                />
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="daily-promise" className="mb-1.5 block text-xs font-medium text-rose-ink">
                  Kalimat Janji di Beranda
                </label>
                <textarea
                  id="daily-promise"
                  rows={2}
                  value={dailyPromise}
                  onChange={(e) => setDailyPromise(e.target.value)}
                  className="w-full rounded-lg border border-blush-border bg-blush-canvas px-3.5 py-2.5 text-sm text-rose-ink outline-none focus:border-rose-accent"
                />
              </div>
            </div>

            {errorMsg && (
              <p role="alert" className="mt-3 text-xs font-medium text-rose-accent">
                {errorMsg}
              </p>
            )}

            <div className="mt-5 flex items-center gap-3">
              <button
                type="submit"
                className="cursor-pointer rounded-full bg-rose-accent px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-rose-accent-hover whitespace-nowrap"
              >
                Simpan Perubahan
              </button>
              {savedNotice && (
                <span className="inline-flex items-center gap-1 text-xs font-medium text-rose-accent">
                  <Check size={14} />
                  Tersimpan
                </span>
              )}
            </div>
          </form>
        </div>
      </section>
    </div>
  );
};
