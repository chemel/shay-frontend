/**
 * Plain text of an HTML string. DOMParser builds an inert document:
 * no scripts run and no images load.
 */
export function htmlToText(html?: string): string {
  const text = new DOMParser().parseFromString(html ?? '', 'text/html').body.textContent ?? '';
  return text.replace(/\s+/g, ' ').trim();
}

export function excerpt(html: string | undefined, length: number): string {
  const text = htmlToText(html);
  return text.length > length ? text.slice(0, length).trimEnd() + '…' : text;
}

export function hostname(url?: string): string {
  if (!url) {
    return '';
  }
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return '';
  }
}
