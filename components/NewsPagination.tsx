'use client';

import { useRouter } from 'next/navigation';
import { Pagination } from '@/components/Pagination';

interface NewsPaginationProps {
  page: number;
  totalPages: number;
  category?: string;
}

export function NewsPagination({ page, totalPages, category }: NewsPaginationProps) {
  const router = useRouter();

  const goToPage = (nextPage: number) => {
    const search = new URLSearchParams();
    if (category && category !== 'all') search.set('category', category);
    if (nextPage > 1) search.set('page', String(nextPage));

    const query = search.toString();
    router.push(query ? `/news?${query}` : '/news');
  };

  return <Pagination page={page} totalPages={totalPages} onPageChange={goToPage} className="pt-2" />;
}
