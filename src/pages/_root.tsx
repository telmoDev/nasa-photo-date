import type { ReactNode } from 'react';
import { ErrorBoundary } from 'waku/router/client';

export default function Root({ children }: { children: ReactNode }) {
  return (
    <ErrorBoundary>
      <html lang="es">
        <head>
          <meta charSet="utf-8" />
          <meta name="viewport" content="width=device-width, initial-scale=1" />
        </head>
        <body>{children}</body>
      </html>
    </ErrorBoundary>
  );
}

export const getConfig = async () => {
  return {
    render: 'static',
  } as const;
};
