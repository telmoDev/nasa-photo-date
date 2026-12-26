'use client';

import { useEffect, useRef, useState } from 'react';
import { daysInMonth, FIRST_MONTH, getMonthPhotos, type Photo } from '../data/photos';
import { resized } from './photo-details';
import { PhotoDialog } from './photo-dialog';

const WEEKDAYS = ['lun', 'mar', 'mié', 'jue', 'vie', 'sáb', 'dom'];
const monthFormat = new Intl.DateTimeFormat('es', {
  month: 'long',
  year: 'numeric',
  timeZone: 'UTC',
});
const dayFormat = new Intl.DateTimeFormat('es', { day: 'numeric', month: 'long', timeZone: 'UTC' });

type PhotoCalendarProps = {
  month: string;
  currentMonth: string;
  selectedDate: string | null;
  buildMonth: string;
  buildPhotos: Photo[];
  onMonthChange: (month: string) => void;
  onReset: () => void;
};

export function PhotoCalendar({
  month,
  currentMonth,
  selectedDate,
  buildMonth,
  buildPhotos,
  onMonthChange,
  onReset,
}: PhotoCalendarProps) {
  const [photosByMonth, setPhotosByMonth] = useState<Record<string, Photo[]>>({
    [buildMonth]: buildPhotos,
  });
  const [failedMonth, setFailedMonth] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);
  // The build's photos do not count: that month may have new ones since.
  const loadedMonths = useRef(new Set<string>());

  useEffect(() => {
    if (loadedMonths.current.has(month)) return;
    let isActive = true;
    getMonthPhotos(month).then(
      (photos) => {
        loadedMonths.current.add(month);
        setPhotosByMonth((previous) => ({ ...previous, [month]: photos }));
      },
      () => isActive && setFailedMonth(month),
    );
    return () => {
      isActive = false;
    };
  }, [month, attempt]);

  const photos = photosByMonth[month];
  const hasFailed = !photos && failedMonth === month;
  const isLoading = !photos && !hasFailed;
  const photoByDate = new Map(photos?.map((photo) => [photo.date, photo]));
  const days = Array.from(
    { length: daysInMonth(month) },
    (_, index) => `${month}-${String(index + 1).padStart(2, '0')}`,
  );
  // getUTCDay starts on Sunday and the calendar on Monday.
  const firstColumn = ((new Date(`${month}-01`).getUTCDay() + 6) % 7) + 1;

  return (
    <section className="mt-14" aria-busy={isLoading}>
      <div className="mb-4 flex items-center gap-1">
        <h2 aria-live="polite" className="mr-auto text-xl font-semibold first-letter:uppercase">
          {monthFormat.format(new Date(`${month}-01`))}
        </h2>
        {(month !== currentMonth || selectedDate) && (
          <button
            type="button"
            onClick={onReset}
            className="h-10 cursor-pointer rounded-full px-3 text-sm whitespace-nowrap font-medium text-gray-700 hover:bg-gray-200"
          >
            Hoy
          </button>
        )}
        <MonthButton
          label="Mes anterior"
          path="M12 5l-5 5 5 5"
          disabled={month <= FIRST_MONTH}
          onClick={() => onMonthChange(addMonths(month, -1))}
        />
        <MonthButton
          label="Mes siguiente"
          path="M8 5l5 5-5 5"
          disabled={month >= currentMonth}
          onClick={() => onMonthChange(addMonths(month, 1))}
        />
      </div>

      {hasFailed && (
        <p role="alert" className="mb-4 text-gray-700">
          No se pudieron cargar las fotos de este mes.{' '}
          <button
            type="button"
            onClick={() => {
              setFailedMonth(null);
              setAttempt(attempt + 1);
            }}
            className="cursor-pointer underline hover:text-gray-900"
          >
            Reintentar
          </button>
        </p>
      )}

      <div aria-hidden="true" className="mb-2 grid grid-cols-7 gap-1 sm:gap-2">
        {WEEKDAYS.map((weekday) => (
          <span key={weekday} className="text-center text-xs font-medium text-gray-500">
            {weekday}
          </span>
        ))}
      </div>
      <ol className="grid grid-cols-7 gap-1 sm:gap-2">
        {days.map((date, index) => (
          <li key={date} style={index === 0 ? { gridColumnStart: firstColumn } : undefined}>
            <Day
              date={date}
              photo={photoByDate.get(date)}
              isSelected={date === selectedDate}
              isLoading={isLoading}
            />
          </li>
        ))}
      </ol>
    </section>
  );
}

type DayProps = {
  date: string;
  photo: Photo | undefined;
  isSelected: boolean;
  isLoading: boolean;
};

function Day({ date, photo, isSelected, isLoading }: DayProps) {
  const number = Number(date.slice(8));

  if (!photo) {
    return (
      <div
        className={`aspect-square rounded-lg bg-gray-200/60 p-1.5 text-xs font-medium text-gray-500 sm:rounded-xl sm:p-2.5 sm:text-sm ${isLoading ? 'animate-pulse motion-reduce:animate-none' : ''}`}
      >
        {number}
      </div>
    );
  }

  return (
    <PhotoDialog photo={photo}>
      {(open) => (
        <button
          type="button"
          aria-haspopup="dialog"
          aria-label={`${dayFormat.format(new Date(date))}: ${photo.title}${photo.isVideo ? ' (vídeo)' : ''}`}
          onClick={open}
          className={`group relative block aspect-square w-full cursor-pointer overflow-hidden rounded-lg bg-gray-900 text-left text-white text-shadow-md outline-offset-2 focus-visible:outline-2 focus-visible:outline-gray-900 sm:rounded-xl ${isSelected ? 'ring-3 ring-amber-400 ring-offset-2 ring-offset-gray-50' : ''}`}
        >
          <img
            src={resized(photo.image, 320)}
            alt=""
            loading="lazy"
            decoding="async"
            className="size-full object-cover transition duration-500 group-hover:scale-105 motion-reduce:transform-none motion-reduce:transition-none"
          />
          {/* Keeps the text readable over light photos. */}
          <span className="absolute inset-0 bg-linear-to-b from-black/65 via-black/10 to-black/10 sm:to-black/80" />
          <span className="absolute top-1.5 left-1.5 text-xs font-semibold sm:top-2.5 sm:left-2.5 sm:text-sm">
            {number}
          </span>
          {photo.isVideo && (
            <svg
              viewBox="0 0 20 20"
              aria-hidden="true"
              className="absolute top-1.5 right-1 size-3.5 fill-current sm:top-2.5 sm:right-2 sm:size-5"
            >
              <path d="M6 4l10 6-10 6z" />
            </svg>
          )}
          <span
            lang="en"
            className="absolute inset-x-2.5 bottom-2 line-clamp-2 text-xs leading-snug font-medium max-sm:hidden"
          >
            {photo.title}
          </span>
        </button>
      )}
    </PhotoDialog>
  );
}

type MonthButtonProps = { label: string; path: string; disabled: boolean; onClick: () => void };

function MonthButton({ label, path, disabled, onClick }: MonthButtonProps) {
  return (
    <button
      type="button"
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      className="flex size-10 cursor-pointer items-center justify-center rounded-full text-gray-700 hover:bg-gray-200 disabled:cursor-default disabled:opacity-30 disabled:hover:bg-transparent"
    >
      <svg
        viewBox="0 0 20 20"
        aria-hidden="true"
        className="size-5 fill-none stroke-current stroke-2"
      >
        <path d={path} strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </button>
  );
}

function addMonths(month: string, amount: number) {
  const [year = 0, number = 0] = month.split('-').map(Number);
  return new Date(Date.UTC(year, number - 1 + amount, 1)).toISOString().slice(0, 7);
}
