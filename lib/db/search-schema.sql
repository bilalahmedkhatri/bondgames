-- Search indexes for public BondsGame content.
-- Apply this manually to the configured PostgreSQL database before enabling
-- production search. Run each statement outside an explicit transaction;
-- CONCURRENTLY avoids blocking normal reads/writes while an index is built.

CREATE INDEX CONCURRENTLY IF NOT EXISTS games_public_search_gin
  ON public.games USING GIN (
    to_tsvector(
      'simple',
      concat_ws(
        ' ',
        title,
        subtitle,
        excerpt,
        developer,
        publisher,
        array_to_string(genres, ' '),
        array_to_string(platforms, ' ')
      )
    )
  );

CREATE INDEX CONCURRENTLY IF NOT EXISTS blog_posts_public_search_gin
  ON public.blog_posts USING GIN (
    to_tsvector('simple', concat_ws(' ', title, excerpt, author_name, metadata_json::text))
  );

CREATE INDEX CONCURRENTLY IF NOT EXISTS hardware_comparisons_public_search_gin
  ON public.hardware_comparisons USING GIN (
    to_tsvector('simple', concat_ws(' ', title, slug, device_a::text, device_b::text, metrics::text))
  );

CREATE INDEX CONCURRENTLY IF NOT EXISTS hardware_benchmarks_public_search_gin
  ON public.hardware_benchmarks USING GIN (
    to_tsvector('simple', concat_ws(' ', hardware_name, game_title, resolution))
  );

CREATE INDEX CONCURRENTLY IF NOT EXISTS creators_public_search_gin
  ON public.creators USING GIN (
    to_tsvector(
      'simple',
      concat_ws(' ', name, handle, role, department, bio, array_to_string(specialties, ' '))
    )
  );
