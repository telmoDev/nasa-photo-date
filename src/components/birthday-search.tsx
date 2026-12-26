'use client';

import { useEffect, useRef, useState, useTransition } from 'react';
import {
  firstBirthdayWithPhoto,
  getPhoto,
  getToday,
  isValidDate,
  type Photo,
} from '../data/photos';
import { PhotoCalendar } from './photo-calendar';
import { PhotoCard } from './photo-card';
import { ShareButton } from './share-button';

type Result = { photo: Photo; age: number } | { error: string };

/** The month and its photos at build time, shown until the browser loads today's. */
type BirthdaySearchProps = { buildMonth: string; buildPhotos: Photo[] };

/** The date form, its result and the calendar, which moves to the month of the result. */
export function BirthdaySearch({ buildMonth, buildPhotos }: BirthdaySearchProps) {
  const input = useRef<HTMLInputElement>(null);
  const [result, setResult] = useState<Result | null>(null);
  const [isPending, startTransition] = useTransition();
  const [month, setMonth] = useState(buildMonth);
  const [currentMonth, setCurrentMonth] = useState(buildMonth);

  useEffect(() => {
    const thisMonth = getToday().slice(0, 7);
    setCurrentMonth(thisMonth);
    setMonth(thisMonth);
  }, []);

  const search = () => {
    const birthDate = input.current?.value ?? '';
    startTransition(async () => {
      const next = await findPhoto(birthDate);
      startTransition(() => {
        setResult(next);
        if ('photo' in next) setMonth(next.photo.date.slice(0, 7));
      });
    });
  };

  return (
    <>
      <form
        onSubmit={(event) => {
          event.preventDefault();
          search();
        }}
        className="mx-auto mt-10 flex max-w-md items-center gap-2 rounded-full bg-white p-2 shadow-lg ring-1 shadow-gray-900/5 ring-gray-900/10 transition hover:shadow-xl has-[input:focus]:ring-2 has-[input:focus]:ring-gray-900"
      >
        <label className="min-w-0 grow cursor-text pl-4 sm:pl-5 text-left text-xs font-medium text-gray-500">
          Tu fecha de nacimiento
          {/* No `name`, so the date never reaches the page's URL, even before the JavaScript loads. */}
          <input
            ref={input}
            aria-describedby="archive-note"
            // Set here because a static page would keep the date of the build.
            onFocus={(event) => (event.currentTarget.max = getToday())}
            type="date"
            required
            min="1900-01-01"
            className="block h-7 w-full appearance-none bg-transparent text-base font-semibold text-gray-900 tabular-nums outline-none sm:text-lg [&::-webkit-calendar-picker-indicator]:cursor-pointer [&::-webkit-calendar-picker-indicator]:opacity-50 [&::-webkit-calendar-picker-indicator]:transition-opacity [&::-webkit-calendar-picker-indicator]:hover:opacity-100 [&::-webkit-date-and-time-value]:text-left"
          />
        </label>
        <button
          type="submit"
          disabled={isPending}
          className="h-13 shrink-0 cursor-pointer rounded-full bg-gray-900 px-4 text-sm font-medium text-white outline-offset-2 transition hover:bg-gray-700 focus-visible:outline-2 focus-visible:outline-gray-900 active:scale-95 disabled:opacity-70 sm:px-6 sm:text-base motion-reduce:transform-none"
        >
          {isPending ? 'Buscando…' : 'Ver mi foto'}
        </button>
      </form>
      <p id="archive-note" className="mt-4 text-center text-sm text-balance text-gray-600">
        Hay fotos desde el 16 de junio de 1995. Si naciste antes, verás la de tu primer cumpleaños
        con foto.
      </p>
      {result && (
        <div
          aria-busy={isPending}
          className={`mt-14 transition-opacity ${isPending ? 'opacity-50' : ''}`}
        >
          {'error' in result ? (
            <p role="alert" className="text-center text-gray-700">
              {result.error}
            </p>
          ) : (
            <BirthdayPhoto photo={result.photo} age={result.age} />
          )}
        </div>
      )}
      <PhotoCalendar
        month={month}
        currentMonth={currentMonth}
        selectedDate={result && 'photo' in result ? result.photo.date : null}
        buildMonth={buildMonth}
        buildPhotos={buildPhotos}
        onMonthChange={setMonth}
        onReset={() => {
          setResult(null);
          setMonth(currentMonth);
        }}
      />
    </>
  );
}

function BirthdayPhoto({ photo, age }: { photo: Photo; age: number }) {
  return (
    <section className="mx-auto max-w-xl">
      <h2 className="mb-6 text-center text-xl font-semibold text-balance">
        {age === 0
          ? 'El día que naciste'
          : `El día que cumpliste ${age} ${age === 1 ? 'año' : 'años'}`}
        {age > 0 && (
          <span className="mt-1 block text-sm font-normal text-gray-600">
            La NASA empezó esta serie en junio de 1995, así que este es tu primer cumpleaños con foto.
          </span>
        )}
      </h2>
      <PhotoCard key={photo.id} photo={photo} />
      <div className="mt-6 flex justify-center">
        <ShareButton key={photo.id} photo={photo} />
      </div>
    </section>
  );
}

async function findPhoto(birthDate: string): Promise<Result> {
  if (!isValidDate(birthDate) || birthDate < '1900-01-01' || birthDate > getToday()) {
    return { error: 'Esa fecha no es válida. Elige un día entre 1900 y hoy.' };
  }
  try {
    const photoDate = firstBirthdayWithPhoto(birthDate);
    const photo = await getPhoto(photoDate);
    if (!photo) return { error: 'La NASA no tiene foto de ese día. Prueba con otra fecha.' };
    return { photo, age: Number(photoDate.slice(0, 4)) - Number(birthDate.slice(0, 4)) };
  } catch {
    return { error: 'No se pudo cargar la foto. Inténtalo de nuevo.' };
  }
}
