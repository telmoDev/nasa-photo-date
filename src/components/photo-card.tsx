import type { Photo } from '../data/photos';
import { Creator, PhotoDate, resized } from './photo-details';
import { PhotoDialog } from './photo-dialog';

export function PhotoCard({ photo }: { photo: Photo }) {
  const { title, creator, image, alt, isVideo } = photo;

  return (
    <article className="group relative flex flex-col overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-gray-900/5 transition duration-300 focus-within:ring-2 focus-within:ring-gray-900 hover:-translate-y-1 hover:shadow-xl motion-reduce:transform-none motion-reduce:transition-none">
      <div className="relative aspect-4/3 overflow-hidden bg-gray-900">
        <img
          src={resized(image, 800)}
          alt={alt}
          lang="en"
          loading="lazy"
          decoding="async"
          className="size-full object-cover transition duration-500 group-hover:scale-105 motion-reduce:transform-none motion-reduce:transition-none"
        />
        {isVideo && (
          <span className="absolute top-3 right-3 rounded-full bg-black/70 px-2.5 py-1 text-xs font-medium text-white">
            Vídeo
          </span>
        )}
      </div>
      <div className="flex grow flex-col p-5">
        <PhotoDate date={photo.date} />
        <PhotoDialog photo={photo}>
          {(open) => (
            <h2 className="mt-2 text-lg leading-snug font-semibold text-balance">
              {/* The ::after overlay makes the whole card clickable. */}
              <button
                type="button"
                lang="en"
                aria-haspopup="dialog"
                onClick={open}
                className="cursor-pointer text-left outline-none after:absolute after:inset-0"
              >
                {title}
              </button>
            </h2>
          )}
        </PhotoDialog>
        {creator && (
          <div className="mt-auto pt-5">
            <div className="border-t border-gray-100 pt-4">
              <Creator name={creator} />
            </div>
          </div>
        )}
      </div>
    </article>
  );
}
