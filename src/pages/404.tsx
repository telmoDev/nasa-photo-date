import { Link } from 'waku';

export default async function NotFoundPage() {
  return (
    <>
      <title>Página no encontrada</title>
      <h1 className="text-4xl font-bold tracking-tight">Página no encontrada</h1>
      <p className="mt-4 text-lg text-gray-600">
        La página que buscas no existe o cambió de dirección.
      </p>
      <Link to="/" className="text-red-700 mt-8 inline-block hover:underline">
        Volver al inicio
      </Link>
    </>
  );
}

export const getConfig = async () => {
  return {
    render: 'static',
  } as const;
};
