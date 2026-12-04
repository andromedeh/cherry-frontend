export interface ExternalBookResult {
  key: string;
  title: string;
  author: string;
  publisherAndYear: string;
  synopsis: string;
  pages: number;
  coverPreviewUrl: string;
  coverLargeUrl: string;
}

interface AppleEbookItem {
  trackId?: number;
  trackName?: string;
  artistName?: string;
  description?: string;
  artworkUrl100?: string;
  releaseDate?: string;
}

interface GoogleBookItem {
  id: string;
  accessInfo?: {
    publicDomain?: boolean;
  };
  volumeInfo?: {
    title?: string;
    subtitle?: string;
    authors?: string[];
    publisher?: string;
    publishedDate?: string;
    description?: string;
    pageCount?: number;
    language?: string;
    imageLinks?: {
      thumbnail?: string;
      smallThumbnail?: string;
    };
  };
}

interface BrasilApiBook {
  isbn?: string;
  title?: string;
  authors?: string[];
  synopsis?: string;
  page_count?: number;
  cover_url?: string;
  publisher?: string;
  year?: number;
}

function stripHtml(text?: string): string {
  if (!text) return '';
  return text
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<[^>]*>/g, '')
    .trim();
}

function extractYear(dateString?: string): number {
  if (!dateString) return 0;
  const match = dateString.match(/\d{4}/);
  return match ? Number(match[0]) : 0;
}

function normalizeText(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]/g, '');
}

function upgradeGoogleCover(url?: string, highRes = false): string {
  if (!url) return '';
  const clean = url.replace('http://', 'https://').replace('&edge=curl', '');
  return highRes ? `${clean}&fife=w600` : clean;
}

async function searchByIsbn(cleanIsbn: string): Promise<ExternalBookResult[]> {
  try {
    const res = await fetch(`https://brasilapi.com.br/api/isbn/v1/${cleanIsbn}`);
    if (res.ok) {
      const book = (await res.json()) as BrasilApiBook;
      const meta = [book.publisher, book.year ? String(book.year) : ''].filter(Boolean);
      return [
        {
          key: `br-${book.isbn || cleanIsbn}`,
          title: book.title || 'Sem título',
          author: book.authors?.join(', ') || 'Autor desconhecido',
          publisherAndYear: meta.join(' • '),
          synopsis: stripHtml(book.synopsis),
          pages: book.page_count || 0,
          coverPreviewUrl: book.cover_url || '',
          coverLargeUrl: book.cover_url || '',
        },
      ];
    }
  } catch {
    // Segue para fallback no Google Books
  }

  const gRes = await fetch(
    `https://www.googleapis.com/books/v1/volumes?q=isbn:${cleanIsbn}&maxResults=3`,
  );
  if (!gRes.ok) return [];

  const gData = (await gRes.json()) as { items?: GoogleBookItem[] };
  return (gData.items || []).map((item) => {
    const info = item.volumeInfo || {};
    const rawThumb = info.imageLinks?.thumbnail || info.imageLinks?.smallThumbnail || '';
    const year = extractYear(info.publishedDate);
    const meta = [info.publisher, year > 0 ? String(year) : ''].filter(Boolean);

    return {
      key: `gb-${item.id}`,
      title: info.subtitle ? `${info.title}: ${info.subtitle}` : info.title || 'Sem título',
      author: info.authors?.join(', ') || 'Autor desconhecido',
      publisherAndYear: meta.join(' • '),
      synopsis: stripHtml(info.description),
      pages: info.pageCount || 0,
      coverPreviewUrl: upgradeGoogleCover(rawThumb, false),
      coverLargeUrl: upgradeGoogleCover(rawThumb, true),
    };
  });
}

async function fetchAppleBooksBr(term: string): Promise<ExternalBookResult[]> {
  const query = encodeURIComponent(term);
  const url = `https://itunes.apple.com/search?term=${query}&media=ebook&country=br&limit=8`;
  const response = await fetch(url);
  if (!response.ok) return [];

  const data = (await response.json()) as { results?: AppleEbookItem[] };

  return (data.results || [])
    .filter((item) => !!item.trackName)
    .map((item, idx) => {
      const year = extractYear(item.releaseDate);
      const rawArt = item.artworkUrl100 || '';

      return {
        key: `apple-${item.trackId ?? idx}`,
        title: item.trackName || 'Sem título',
        author: item.artistName || 'Autor desconhecido',
        publisherAndYear: year > 0 ? `Edição Digital • ${year}` : 'Edição Atual',
        synopsis: stripHtml(item.description),
        pages: 0, // Será preenchido cruzando com o Google Books
        coverPreviewUrl: rawArt.replace('100x100bb', '200x200bb'),
        coverLargeUrl: rawArt.replace('100x100bb', '600x600bb'),
      };
    });
}

async function fetchGoogleBooksBr(term: string): Promise<ExternalBookResult[]> {
  const query = encodeURIComponent(term);
  const url = `https://www.googleapis.com/books/v1/volumes?q=${query}&langRestrict=pt&country=BR&printType=books&maxResults=15`;
  const response = await fetch(url);
  if (!response.ok) return [];

  const data = (await response.json()) as { items?: GoogleBookItem[] };

  return (data.items || [])
    // Descarta digitalizações antigas de domínio público
    .filter((item) => !item.accessInfo?.publicDomain)
    .map((item) => {
      const info = item.volumeInfo || {};
      const rawThumb = info.imageLinks?.thumbnail || info.imageLinks?.smallThumbnail || '';
      const year = extractYear(info.publishedDate);
      const meta = [info.publisher, year > 0 ? String(year) : ''].filter(Boolean);

      return {
        key: `gb-${item.id}`,
        title: info.subtitle ? `${info.title}: ${info.subtitle}` : info.title || 'Sem título',
        author: info.authors?.join(', ') || 'Autor desconhecido',
        publisherAndYear: meta.join(' • '),
        synopsis: stripHtml(info.description),
        pages: info.pageCount || 0,
        coverPreviewUrl: upgradeGoogleCover(rawThumb, false),
        coverLargeUrl: upgradeGoogleCover(rawThumb, true),
        _year: year,
        _isPt: info.language === 'pt' ? 1 : 0,
      };
    })
    .sort((a, b) => {
      if (b._isPt !== a._isPt) return b._isPt - a._isPt;
      const aCover = a.coverPreviewUrl ? 1 : 0;
      const bCover = b.coverPreviewUrl ? 1 : 0;
      if (bCover !== aCover) return bCover - aCover;
      return b._year - a._year;
    });
}

/**
 * Função principal consumida pelo composable/formulário.
 * Futuramente, basta substituir o corpo desta função por uma chamada ao backend NestJS.
 */
export async function searchBooksOnline(rawQuery: string): Promise<ExternalBookResult[]> {
  const term = rawQuery.trim();
  if (!term) return [];

  // 1. Busca direta por ISBN
  const cleanIsbn = term.replace(/[-\s]/g, '');
  if (/^(97[89])?\d{9}[\dXx]$/.test(cleanIsbn)) {
    return searchByIsbn(cleanIsbn);
  }

  // 2. Busca por Título/Autor combinando Apple Books BR + Google Books BR
  const [appleSettled, googleSettled] = await Promise.allSettled([
    fetchAppleBooksBr(term),
    fetchGoogleBooksBr(term),
  ]);

  const appleResults = appleSettled.status === 'fulfilled' ? appleSettled.value : [];
  const googleResults = googleSettled.status === 'fulfilled' ? googleSettled.value : [];

  // Enriquece os resultados do Apple Books com o número de páginas encontrado no Google Books
  const enrichedApple = appleResults.map((appleBook) => {
    const normTitle = normalizeText(appleBook.title);
    const matchingGoogle = googleResults.find(
      (gBook) =>
        gBook.pages > 0 &&
        (normalizeText(gBook.title).includes(normTitle) ||
          normTitle.includes(normalizeText(gBook.title))),
    );

    return {
      ...appleBook,
      pages: matchingGoogle?.pages || 0,
      synopsis: appleBook.synopsis || matchingGoogle?.synopsis || '',
    };
  });

  // Complementa com resultados do Google Books que ainda não apareceram na lista
  const seenTitles = new Set(enrichedApple.map((b) => normalizeText(b.title)));
  const extraGoogle = googleResults.filter((gBook) => {
    const norm = normalizeText(gBook.title);
    if (seenTitles.has(norm)) return false;
    seenTitles.add(norm);
    return true;
  });

  return [...enrichedApple, ...extraGoogle].slice(0, 8);
}
