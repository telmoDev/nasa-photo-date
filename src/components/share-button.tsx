'use client';

import { useEffect, useRef, useState } from 'react';
import type { Photo } from '../data/photos';
import { resized } from './photo-details';

const dateFormat = new Intl.DateTimeFormat('es', { dateStyle: 'long', timeZone: 'UTC' });

/** Opens the system's share menu with the photo or, where there is none, copies the text. */
export function ShareButton({ photo }: { photo: Photo }) {
  const file = useRef<File | null>(null);
  const [message, setMessage] = useState('');

  // Loaded in advance because browsers only allow sharing right after a click.
  useEffect(() => {
    if (photo.isVideo || !('share' in navigator)) return;
    const controller = new AbortController();
    loadFile(photo, controller.signal).then(
      (loaded) => (file.current = loaded),
      () => {}, // Without the file, the link to the photo is shared instead.
    );
    return () => {
      controller.abort();
      file.current = null;
    };
  }, [photo]);

  const share = async () => {
    setMessage('');
    const files = file.current ? [file.current] : [];
    const canShareFile = files.length > 0 && navigator.canShare?.({ files });
    const text = shareText(photo, !canShareFile);

    if ('share' in navigator) {
      try {
        await navigator.share(canShareFile ? { files, text } : { text });
        return;
      } catch (error) {
        // The visitor closed the menu.
        if (error instanceof DOMException && error.name === 'AbortError') return;
      }
    }
    try {
      await navigator.clipboard.writeText(text);
      setMessage('Texto copiado. Pégalo donde quieras compartirlo.');
    } catch {
      setMessage('No se pudo compartir la foto.');
    }
  };

  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
      <button
        type="button"
        onClick={share}
        className="flex h-11 cursor-pointer items-center gap-2 rounded-full bg-gray-900 px-5 text-sm font-medium text-white outline-offset-2 transition hover:bg-gray-700 focus-visible:outline-2 focus-visible:outline-gray-900 active:scale-95 motion-reduce:transform-none"
      >
        <svg
          viewBox="0 0 20 20"
          aria-hidden="true"
          className="size-4.5 fill-none stroke-current stroke-[1.75]"
        >
          <path
            d="M10 12.5V2.5M6.5 5.5L10 2l3.5 3.5M6 9H4.5v8.5h11V9H14"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
        Compartir
      </button>
      <p role="status" className="text-sm text-gray-600">
        {message}
      </p>
    </div>
  );
}

async function loadFile({ image, date }: Photo, signal: AbortSignal) {
  const res = await fetch(resized(image, 1600), { signal });
  if (!res.ok) throw new Error(`Image error: ${res.status}`);
  const blob = await res.blob();
  const extension = blob.type.split('/')[1]?.replace('jpeg', 'jpg') ?? 'jpg';
  return new File([blob], `nasa-${date}.${extension}`, { type: blob.type });
}

function shareText({ title, date, creator, href, isVideo }: Photo, withLink: boolean) {
  return [
    `${isVideo ? 'El vídeo' : 'La foto'} que la NASA publicó el ${dateFormat.format(new Date(date))}: «${title}».`,
    creator && `Crédito: ${creator}`,
    withLink && href,
    `Descubre la de tu cumpleaños: ${window.location.origin}`,
  ]
    .filter(Boolean)
    .join('\n');
}
