'use client';

import { useId, useRef, useState, type ReactNode } from 'react';
import type { Photo } from '../data/photos';
import { PhotoDetails } from './photo-details';
import { ShareButton } from './share-button';

type PhotoDialogProps = { photo: Photo; children: (open: () => void) => ReactNode };

/** The photo's pop-up. `children` renders the button that opens it. */
export function PhotoDialog({ photo, children }: PhotoDialogProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [isOpen, setIsOpen] = useState(false);
  const titleId = useId();

  const open = () => {
    setIsOpen(true);
    dialog.current?.showModal();
  };

  return (
    <>
      {children(open)}
      <dialog
        ref={dialog}
        aria-labelledby={titleId}
        onClose={() => setIsOpen(false)}
        // The content covers the whole dialog, so only a click on the backdrop targets it.
        onClick={(event) => event.target === event.currentTarget && dialog.current?.close()}
        className="m-auto max-h-[90dvh] w-[calc(100%-2rem)] max-w-3xl overflow-y-auto overscroll-contain rounded-2xl bg-white text-gray-900 shadow-2xl backdrop:bg-black/70"
      >
        <div>
          <div className="sticky top-0 z-10 flex items-start justify-between gap-4 border-b border-gray-100 bg-white py-3 pr-3 pl-6">
            <h2
              id={titleId}
              lang="en"
              className="py-1.5 text-xl leading-snug font-semibold text-balance"
            >
              {photo.title}
            </h2>
            <button
              type="button"
              aria-label="Cerrar"
              onClick={() => dialog.current?.close()}
              className="flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-full text-gray-600 hover:bg-gray-100 hover:text-gray-900"
            >
              <svg viewBox="0 0 20 20" aria-hidden="true" className="size-5 stroke-current stroke-2">
                <path d="M5 5l10 10M15 5L5 15" strokeLinecap="round" />
              </svg>
            </button>
          </div>
          {/* Mounted only while open, so closing stops a playing video. */}
          {isOpen && (
            <>
              <PhotoDetails photo={photo} />
              <div className="px-6 pb-6">
                <ShareButton photo={photo} />
              </div>
            </>
          )}
        </div>
      </dialog>
    </>
  );
}
