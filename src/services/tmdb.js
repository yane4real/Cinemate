import { TMDB_API_KEY, TMDB_IMAGE_BASE_URL } from '../config/tmdb';

const BASE_URL = 'https://api.themoviedb.org/3';

const buildQueryString = (params) =>
  Object.entries(params)
    .filter(([, value]) => value !== undefined && value !== null && value !== '')
    .map(([key, value]) => `${encodeURIComponent(key)}=${encodeURIComponent(value)}`)
    .join('&');

const request = async (endpoint, params = {}) => {
    if (!TMDB_API_KEY) {
      throw new Error('TMDB API key is missing. Create src/config/tmdb.js from the example file.');
    }

    const query = buildQueryString({
      api_key: TMDB_API_KEY,
      language: 'en-US',
      include_adult: 'false',
      ...params,
    });

    const url = `${BASE_URL}${endpoint}${query ? `?${query}` : ''}`;

    const response = await fetch(url);

    if (!response.ok) {
      const errorText = await response.text().catch(() => '');
      throw new Error(`TMDB request failed (${response.status}): ${errorText}`);
    }

    return response.json();
};

export const fetchMoviesByGenre = (genreIds = [], page = 1) =>
  request('/discover/movie', {
    with_genres: genreIds.join(','),
    sort_by: 'popularity.desc',
    page,
  });

export const fetchPopularMovies = (page = 1) =>
  request('/movie/popular', { page });

export const searchMovies = (query, page = 1) =>
  request('/search/movie', { query, page });

export const fetchMovieDetails = (movieId) =>
  request(`/movie/${movieId}`, { append_to_response: 'videos,credits,recommendations' });

export const getImageUrl = (path, size = 'w500') =>
  path ? `${TMDB_IMAGE_BASE_URL}/${size}${path}` : null;
