export const mapTmdbMovie = (movie) => ({
  id: movie.id,
  title: movie.title ?? movie.name ?? 'Untitled',
  originalTitle: movie.original_title ?? movie.original_name ?? movie.title,
  overview: movie.overview ?? '',
  posterPath: movie.poster_path ?? null,
  backdropPath: movie.backdrop_path ?? null,
  releaseDate: movie.release_date ?? movie.first_air_date ?? null,
  voteAverage: movie.vote_average ?? null,
  genreIds: movie.genre_ids ?? [],
  language: movie.original_language ?? 'en',
  popularity: movie.popularity ?? 0,
  mediaType: movie.media_type ?? 'movie',
});

export const mergeMovieData = (base, overrides = {}) => ({
  ...base,
  ...overrides,
  posterPath: overrides.posterPath ?? overrides.poster_path ?? base.posterPath,
  backdropPath: overrides.backdropPath ?? overrides.backdrop_path ?? base.backdropPath,
  releaseDate: overrides.releaseDate ?? overrides.release_date ?? base.releaseDate,
});

export const ensureMovieShape = (movie = {}) => {
  if (!movie || typeof movie !== 'object') return movie;

  const base = mapTmdbMovie({
    id: movie.id,
    title: movie.title ?? movie.name ?? movie.originalTitle,
    name: movie.name,
    original_title: movie.originalTitle ?? movie.original_title ?? movie.title,
    overview: movie.overview,
    poster_path: movie.posterPath ?? movie.poster_path ?? null,
    backdrop_path: movie.backdropPath ?? movie.backdrop_path ?? null,
    release_date: movie.releaseDate ?? movie.release_date ?? null,
    vote_average: movie.voteAverage ?? movie.vote_average ?? null,
    genre_ids: movie.genreIds,
    original_language: movie.language,
    popularity: movie.popularity,
  });

  return {
    ...movie,
    ...base,
    posterPath: base.posterPath,
    poster_path: base.posterPath,
    backdropPath: base.backdropPath,
    backdrop_path: base.backdropPath,
    releaseDate: base.releaseDate,
    release_date: base.releaseDate,
    voteAverage: base.voteAverage,
    vote_average: base.voteAverage,
  };
};

export const buildStorageMoviePayload = (movie) => {
  const normalised = ensureMovieShape(movie);

  return {
    id: normalised.id,
    title: normalised.title,
    originalTitle: normalised.originalTitle,
    posterPath: normalised.posterPath,
    poster_path: normalised.posterPath,
    backdropPath: normalised.backdropPath,
    backdrop_path: normalised.backdropPath,
    releaseDate: normalised.releaseDate,
    release_date: normalised.releaseDate,
    voteAverage: normalised.voteAverage,
    vote_average: normalised.voteAverage,
    overview: normalised.overview ?? '',
    mediaType: normalised.mediaType,
  };
};

export const mapTmdbDetailedMovie = (movie) => ({
  ...mapTmdbMovie(movie),
  backdropPath: movie.backdrop_path ?? movie.poster_path ?? null,
  genres: movie.genres?.map((genre) => ({ id: genre.id, name: genre.name })) ?? [],
  runtime: movie.runtime ?? null,
  tagline: movie.tagline ?? '',
  status: movie.status ?? '',
  budget: movie.budget ?? null,
  revenue: movie.revenue ?? null,
  homepage: movie.homepage ?? '',
});

export const extractCast = (credits, limit = 8) =>
  credits?.cast
    ?.slice(0, limit)
    .map((member) => ({
      id: member.id,
      name: member.name,
      character: member.character,
      profilePath: member.profile_path,
    })) ?? [];

export const formatRuntime = (minutes) => {
  if (!minutes || Number.isNaN(minutes)) {
    return null;
  }
  const hrs = Math.floor(minutes / 60);
  const mins = minutes % 60;
  if (!hrs) {
    return `${mins}m`;
  }
  return `${hrs}h ${mins}m`;
};
