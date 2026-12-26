export const SPONSORED_CONTENT_LABEL = 'Sponsored Content';

export function blogLinkRel(external: boolean, sponsoredArticle: boolean, rel: unknown): string {
  const sponsoredLink = typeof rel === 'string' && rel.toLowerCase().split(/[\s,]+/).includes('sponsored');
  if (external && (sponsoredArticle || sponsoredLink)) return 'sponsored noopener noreferrer';
  return external ? 'nofollow noopener noreferrer' : 'noopener noreferrer';
}
