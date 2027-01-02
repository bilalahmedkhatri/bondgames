import { Pagination } from '@/components/Pagination';

interface GamesPaginationProps {
  page: number;
  totalPages: number;
  params: {
    q?: string;
    genre?: string;
    platform?: string;
    status?: string;
    sort?: string;
  };
}

export function GamesPagination({ page, totalPages, params }: GamesPaginationProps) {
  const hrefForPage = (nextPage: number) => {
    const search = new URLSearchParams();
    if (params.q) search.set('q', params.q);
    if (params.genre && params.genre !== 'all') search.set('genre', params.genre);
    if (params.platform && params.platform !== 'all') search.set('platform', params.platform);
    if (params.status && params.status !== 'all') search.set('status', params.status);
    if (params.sort && params.sort !== 'popular') search.set('sort', params.sort);
    if (nextPage > 1) search.set('page', String(nextPage));

    const query = search.toString();
    return query ? `/games?${query}` : '/games';
  };

  return <Pagination page={page} totalPages={totalPages} hrefForPage={hrefForPage} className="pt-2" />;
}
