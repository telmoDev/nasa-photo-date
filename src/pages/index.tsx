import { BirthdaySearch } from '../components/birthday-search';
import { getMonthPhotos, getToday } from '../data/photos';

export default async function HomePage() {
  const month = getToday().slice(0, 7);
  const photos = await getMonthPhotos(month);

  return (
    <>
      <title>El universo en tu cumpleaños</title>
      <div className="text-center">
        <h1 className="text-4xl font-bold tracking-tight text-balance sm:text-5xl">
          ¿Cómo se veía el universo el día que naciste?
        </h1>
        <p className="mt-4 text-lg text-balance text-gray-600">
          Escribe tu fecha de nacimiento y mira la foto que la NASA publicó ese día.
        </p>
      </div>
      <BirthdaySearch buildMonth={month} buildPhotos={photos} />
    </>
  );
}

export const getConfig = async () => {
  return {
    render: 'static',
  } as const;
};
