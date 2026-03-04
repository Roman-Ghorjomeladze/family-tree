import apiClient from './apiClient';

export const searchApi = {
  globalSearch: (q: string, page = 1, limit = 20) =>
    apiClient.get('/search', { params: { q, page, limit } }).then((r) => r.data.data),

  searchPosts: (q: string, page = 1, limit = 20) =>
    apiClient.get('/search/posts', { params: { q, page, limit } }).then((r) => r.data.data),

  searchUsers: (q: string, page = 1, limit = 20) =>
    apiClient.get('/search/users', { params: { q, page, limit } }).then((r) => r.data.data),

  getPopularTags: (limit = 30) =>
    apiClient.get('/search/tags', { params: { limit } }).then((r) => r.data.data),
};
