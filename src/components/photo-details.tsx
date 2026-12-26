import type { Photo } from '../data/photos';

const dateFormat = new Intl.DateTimeFormat('es', { dateStyle: 'full', timeZone: 'UTC' });

export function PhotoDetails({ photo }: { photo: Photo }) {
  return (
    <>
      <div className="flex justify-center bg-gray-950">
        <Media photo={photo} />
      </div>
      <div className="space-y-5 p-6">
        <PhotoDate date={photo.date} />
        <p lang="en" className="leading-relaxed wrap-break-word text-gray-700">
          {photo.explanation}
        </p>
        {photo.creator && <Creator name={photo.creator} />}
        <p className="flex flex-wrap gap-x-6 gap-y-2 text-sm font-medium">
          <a href={photo.href} target="_blank" rel="noreferrer" className="underline">
            Ver en la NASA
          </a>
          {!photo.isVideo && (
            <a href={photo.image} target="_blank" rel="noreferrer" className="underline">
              Imagen en tamaño completo
            </a>
          )}
        </p>
      </div>
    </>
  );
}

function Media({ photo: { video, title, image, alt } }: { photo: Photo }) {
  if (video && /\.(mp4|webm)$/i.test(video)) {
    return (
      <video src={video} poster={resized(image, 1600)} controls className="max-h-[60dvh] w-full" />
    );
  }
  if (video) {
    return <iframe src={video} title={title} allowFullScreen className="aspect-video w-full" />;
  }
  return (
    <img
      src={resized(image, 1600)}
      alt={alt}
      lang="en"
      className="max-h-[60dvh] object-contain"
    />
  );
}

export function PhotoDate({ date }: { date: string }) {
  return (
    <time dateTime={date} className="block text-xs font-medium text-gray-500 first-letter:uppercase">
      {dateFormat.format(new Date(date))}
    </time>
  );
}

export function Creator({ name }: { name: string }) {
  return (
    <p className="text-sm wrap-break-word text-gray-700">
      <span className="block text-xs text-gray-500">Creado por</span>
      {name}
    </p>
  );
}

// The originals can weigh over 10 MB; NASA's CDN serves resized versions from this path.
export function resized(url: string, width: number) {
  // GIFs keep the original, which may be animated.
  return url.includes('/content/dam/') && !/\.gif$/i.test(url)
    ? `${url.replace('/content/dam/', '/dynamicimage/assets/')}?w=${width}&fit=clip`
    : url;
}
