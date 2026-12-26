const topics = [
  {
    slug: 'pages',
    title: 'Páginas y layouts',
    body: 'Cada archivo de src/pages se convierte en una página. Esta viene de topics/[slug].tsx y sus datos, de src/data/topics.ts.',
    guide: 'https://waku.gg/guides/pages-and-layouts',
  },
  {
    slug: 'rendering',
    title: 'Renderizado estático y dinámico',
    body: "Una página puede ser estática o generarse en cada petición. Para lo segundo, pon render en 'dynamic' en su getConfig.",
    guide: 'https://waku.gg/guides/static-and-dynamic-rendering',
  },
  {
    slug: 'deployment',
    title: 'Compilar y desplegar',
    body: 'El build guarda el sitio en dist/public, que cualquier hosting estático puede servir. Las páginas dinámicas y las funciones de servidor necesitan un servidor.',
    guide: 'https://waku.gg/guides/building-for-production',
  },
];

export async function getTopics() {
  return topics;
}

export async function getTopic(slug: string) {
  const topic = topics.find((item) => item.slug === slug);
  if (!topic) {
    throw new Error(`Unknown topic: ${slug}`);
  }
  return topic;
}
