# CLAUDE.md

Este archivo orienta a Claude Code (claude.ai/code) cuando trabaja con el código de este repositorio.

«Universo de Cumpleaños»: escribes una fecha de nacimiento y ves la foto que la NASA publicó ese día (Astronomy Picture of the Day). Está hecho con Waku (React Server Components), React 19 y Tailwind CSS 4. Los textos de la interfaz están en español. Los títulos, las explicaciones y los textos alternativos de las fotos llegan de la NASA en inglés y se marcan con `lang="en"`.

## Comandos

- `npm run dev`: servidor de desarrollo en http://localhost:3000
- `npm run build`: build de producción en `dist`
- `npm run start`: sirve el build en http://localhost:8080
- `npx tsc --noEmit`: revisa los tipos (no hay un script para esto)
- `npm run lint`: Oxlint
- `npm run format`: Oxfmt. No hay archivo de configuración, así que aplica sus valores por defecto, que no coinciden con el estilo actual del código, y reescribe los archivos.
- `npm run typegen`: regenera los tipos de las rutas en `src/pages.gen.ts`

No hay tests.

## Arquitectura

El sitio es totalmente estático: `dist/public` se puede servir desde cualquier hosting. No uses `render: 'dynamic'` ni funciones de servidor.

- Búsqueda: `BirthdaySearch` llama a la API de la NASA directamente desde el navegador (la API permite CORS). Muestra el resultado y mueve el calendario a ese mes. La fecha de nacimiento no debe aparecer nunca en la URL de la página: por eso el campo no tiene `name`.
- Calendario: `PhotoCalendar` muestra un mes. El mes del build va incluido en el HTML; al cargar la página, el navegador pasa al mes actual y pide sus fotos.
- No muestres la fecha de hoy calculada durante el build sin corregirla después en el navegador: quedaría fija. `getToday` usa la hora del este de EE. UU., que es cuando publica la NASA.
- El contenido del pop-up solo se monta mientras está abierto: así, al cerrarlo, se detiene el vídeo que se esté reproduciendo.

`src/data/photos.ts` es el único módulo que llama a la NASA, tanto en el build como en el navegador. Convierte el `ApiPhoto` original en un `Photo` limpio; los componentes solo deben recibir `Photo`.

## Comportamiento de la API de la NASA

URL base: `https://science.nasa.gov/wp-json/wp/v2/apod-basic`. No necesita clave.

- Un día concreto se pide con `/apod-basic/yymmdd`. La ruta de la lista ignora el parámetro `date` sin avisar y devuelve las fotos más recientes.
- Un rango se pide con `?date_from=yymmdd&date_to=yymmdd`. Con otro formato o un día inexistente responde 400, y devuelve como máximo 25 fotos aunque se pidan más con `per_page`; por eso cada mes se pide en dos mitades.
- El archivo empieza el 1995-06-16 y no tiene fotos del 17 al 19 de junio de 1995. Para fechas de nacimiento anteriores, `firstBirthdayWithPhoto` elige el primer cumpleaños que tenga foto.
- En los GIF y los vídeos de YouTube, frecuentes en las entradas antiguas, `hdurl` es un logo genérico de la NASA (`news-thumbnail.png`). La imagen real solo está en `basic_html`.
- `credit` y `explanation` son HTML. Se convierten a texto a propósito, para no insertar HTML externo. `credit` puede venir vacío.
- Los originales pueden pesar más de 10 MB. Al cambiar `/content/dam/` por `/dynamicimage/assets/` en la URL y añadir `?w=800&fit=clip`, se obtiene una versión reducida. Los GIF se dejan como están porque pueden ser animados.

## Restos de la plantilla

`src/components/card.tsx` y `counter.tsx` no se usan. `src/pages/topics/[slug].tsx`, `src/data/topics.ts` y el README también vienen de la plantilla de Waku.
