import '../styles.css';
import type { ReactNode } from 'react';

type RootLayoutProps = { children: ReactNode };

export default async function RootLayout({ children }: RootLayoutProps) {
  return (
    <div className="flex min-h-svh flex-col bg-gray-50 text-gray-900">
      <meta name="description" content="Descubre la foto que la NASA publicó el día que naciste." />
      <link rel="icon" type="image/svg+xml" href="/images/logo.svg" />
      <header className="border-b border-gray-200 bg-white">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-x-6 gap-y-2 px-6 py-4">
          {/* Not a <Link>: a full load also clears a search result, which is not in the URL. */}
          <a href="/" className="flex items-center gap-2.5 text-lg font-semibold tracking-tight">
            <img src="/images/logo.svg" alt="" width={32} height={32} />
            Universo de Cumpleaños
          </a>
          <a
            href="https://science.nasa.gov/apod/"
            className="text-sm text-gray-600 hover:text-gray-900"
          >
            Foto del día de la NASA
          </a>
        </div>
      </header>
      <main className="mx-auto w-full max-w-5xl grow px-6 py-12 sm:py-20">{children}</main>
      <footer className="border-t border-gray-200 bg-white">
        <div className="mx-auto flex max-w-5xl flex-wrap justify-between gap-x-6 gap-y-1 px-6 py-6 text-sm text-gray-600">
          <p>
            Creado por{' '}
            <a href="https://telmo-ramirez.dev" className="underline hover:text-gray-900">
              Telmo Ramirez
            </a>
          </p>
          <p>
            Fotos y datos proporcionados por la{' '}
            <a href="https://www.nasa.gov" className="underline hover:text-gray-900">
              NASA
            </a>
          </p>
        </div>
      </footer>
    </div>
  );
}

export const getConfig = async () => {
  return {
    render: 'static',
  } as const;
};
