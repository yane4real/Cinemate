export const TMDB_GENRE_ID_MAP = {
  Action: 28,
  Adventure: 12,
  Animation: 16,
  Comedy: 35,
  Crime: 80,
  Documentary: 99,
  Drama: 18,
  Fantasy: 14,
  Horror: 27,
  Mystery: 9648,
  Musical: 10402,
  Romance: 10749,
  'Sci-Fi': 878,
  Thriller: 53,
};

export const GENRE_OPTIONS = Object.keys(TMDB_GENRE_ID_MAP);

export const getGenreIdsFromNames = (genreNames = []) =>
  genreNames
    .map((name) => TMDB_GENRE_ID_MAP[name])
    .filter((id) => typeof id === 'number');
