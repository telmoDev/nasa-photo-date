const API = 'https://science.nasa.gov/wp-json/wp/v2/apod-basic';

// The first photo is from 1995-06-16, but there are none for the three days after it.
const FIRST_DAY = '1995-06-16';
const DAILY_SINCE = '1995-06-20';
export const FIRST_MONTH = FIRST_DAY.slice(0, 7);

interface ApiPhoto {
  date: string;
  post_id: string | number;
  title: string;
  permalink: string;
  media_type: string;
  explanation: string;
  credit: string;
  alt: string;
  hdurl: string;
  basic_html: string;
}

export interface Photo {
  id: string;
  date: string;
  title: string;
  creator: string;
  explanation: string;
  alt: string;
  image: string;
  isVideo: boolean;
  /** A YouTube or Vimeo embed, or a video file. Null for photos and unknown players. */
  video: string | null;
  href: string;
}

/** Takes a yyyy-mm month. Days without a photo are missing from the result. */
export async function getMonthPhotos(month: string): Promise<Photo[]> {
  // The API returns at most 25 photos per request, so each half of the month is a request.
  const halves = await Promise.all([
    getPhotosBetween(`${month}-01`, `${month}-15`),
    getPhotosBetween(`${month}-16`, `${month}-${daysInMonth(month)}`),
  ]);
  return halves.flat();
}

async function getPhotosBetween(from: string, to: string) {
  const res = await fetch(`${API}?date_from=${toApiDate(from)}&date_to=${toApiDate(to)}`);
  if (!res.ok) throw new Error(`NASA API error: ${res.status}`);
  const photos: ApiPhoto[] = await res.json();
  return photos.map(toPhoto);
}

/** Takes a yyyy-mm-dd date. Returns null when NASA has no photo for that day. */
export async function getPhoto(date: string): Promise<Photo | null> {
  // The day goes in the path; the API ignores a `date` query parameter.
  const res = await fetch(`${API}/${toApiDate(date)}`);
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`NASA API error: ${res.status}`);
  return toPhoto(await res.json());
}

// The API uses yymmdd.
function toApiDate(date: string) {
  return date.slice(2).replaceAll('-', '');
}

function toPhoto(photo: ApiPhoto): Photo {
  const isVideo = photo.media_type === 'video';
  return {
    id: String(photo.post_id),
    date: photo.date,
    title: photo.title,
    creator: creditToText(photo.credit),
    explanation: explanationToText(photo.explanation),
    alt: photo.alt,
    image: findImage(photo),
    isVideo,
    video: isVideo ? findVideo(photo.basic_html) : null,
    href: photo.permalink,
  };
}

// For GIFs and YouTube videos, common in older entries, the API sends the NASA logo as the image.
// The real one is only in the entry's HTML.
function findImage({ hdurl, basic_html }: ApiPhoto) {
  if (!hdurl.endsWith('/news-thumbnail.png')) return hdurl;
  const image = basic_html.match(
    /https:\/\/assets\.science\.nasa\.gov\/content\/dam\/science\/cds\/apod\/[^"]+\.(?:gif|jpe?g|png)/i,
  )?.[0];
  const youtubeId = basic_html.match(/youtube(?:-nocookie)?\.com\/embed\/([\w-]+)/)?.[1];
  return image ?? (youtubeId ? `https://img.youtube.com/vi/${youtubeId}/hqdefault.jpg` : hdurl);
}

function findVideo(html: string) {
  const file = html.match(/<source[^>]+src="(https:\/\/[^"]+\.(?:mp4|webm))"/i)?.[1];
  const embed = html.match(
    /<iframe[^>]+src="(?:https?:)?(\/\/(?:www\.youtube(?:-nocookie)?\.com\/embed|player\.vimeo\.com\/video)\/[^"]+)"/i,
  )?.[1];
  return file ?? (embed ? `https:${embed.replaceAll('&amp;', '&')}` : null);
}

// Older entries start with a "Credit:" label.
function creditToText(html: string) {
  return htmlToText(html.replace(/(<br\s*\/?>\s*)+$/i, '').replace(/<br\s*\/?>/gi, ' · ')).replace(
    /^(?:\w+ )?Credit(?: (?:&|and) (?:Copyright|License))?\s*:\s*/i,
    '',
  );
}

// Entries end with announcements such as "Tomorrow's picture", in bold after a line break.
function explanationToText(html: string) {
  return htmlToText(
    html.replace(/(<br\s*\/?>\s*)+<(b|strong)>.*$/is, '').replace(/<br\s*\/?>/gi, ' '),
  ).replace(/^Explanation:\s*/i, '');
}

function htmlToText(html: string) {
  return html
    .replace(/<[^>]+>/g, '')
    .replace(/&#(\d+);/g, (_, code) => String.fromCodePoint(Number(code)))
    .replace(/&quot;/g, '"')
    .replace(/&nbsp;/g, ' ')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&')
    .replace(/\s+/g, ' ')
    .replace(/\( /g, '(')
    .replace(/ ([),;.])/g, '$1')
    .trim();
}

export function isValidDate(date: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return false;
  const parsed = new Date(date);
  // Rejects days that do not exist, which Date would roll over to the next month.
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().startsWith(date);
}

/** The birth date itself or, for people born before the archive, their first birthday in it. */
export function firstBirthdayWithPhoto(birthDate: string) {
  if (birthDate === FIRST_DAY || birthDate >= DAILY_SINCE) return birthDate;
  const monthDay = birthDate.slice(4);
  let year = 1995;
  while (`${year}${monthDay}` < DAILY_SINCE || !isValidDate(`${year}${monthDay}`)) year++;
  return `${year}${monthDay}`;
}

/** Today's date where NASA publishes, on US Eastern time. */
export function getToday() {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'America/New_York' }).format(new Date());
}

export function daysInMonth(month: string) {
  const [year = 0, number = 0] = month.split('-').map(Number);
  return new Date(Date.UTC(year, number, 0)).getUTCDate();
}
