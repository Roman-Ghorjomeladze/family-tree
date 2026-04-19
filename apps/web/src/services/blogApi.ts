import apiClient from './apiClient';

export const blogApi = {
  // Posts
  listPosts: (page = 1, limit = 20, language?: string, tag?: string) => {
    const params: Record<string, unknown> = { page, limit };
    if (language) params.language = language;
    if (tag) params.tag = tag;
    return apiClient.get('/blog/posts', { params }).then((r) => r.data.data);
  },

  getPost: (slug: string) =>
    apiClient.get(`/blog/posts/${slug}`).then((r) => r.data.data),

  getMyPosts: (page = 1, limit = 20) =>
    apiClient.get('/blog/posts/my', { params: { page, limit } }).then((r) => r.data.data),

  createPost: (data: {
    title: string;
    content: string;
    excerpt?: string;
    coverImageUrl?: string;
    status?: string;
    language?: string;
    tags?: string[];
  }) => apiClient.post('/blog/posts', data).then((r) => r.data.data),

  updatePost: (id: string, data: Record<string, unknown>) =>
    apiClient.patch(`/blog/posts/${id}`, data).then((r) => r.data.data),

  deletePost: (id: string) =>
    apiClient.delete(`/blog/posts/${id}`).then((r) => r.data),

  searchPosts: (q: string, page = 1, limit = 20) =>
    apiClient.get('/blog/posts/search', { params: { q, page, limit } }).then((r) => r.data.data),

  // Comments
  getComments: (postId: string, page = 1) =>
    apiClient.get(`/blog/posts/${postId}/comments`, { params: { page } }).then((r) => r.data.data),

  createComment: (postId: string, content: string, parentId?: string) =>
    apiClient.post(`/blog/posts/${postId}/comments`, { content, parentId }).then((r) => r.data.data),

  updateComment: (commentId: string, content: string) =>
    apiClient.patch(`/blog/comments/${commentId}`, { content }).then((r) => r.data.data),

  deleteComment: (commentId: string) =>
    apiClient.delete(`/blog/comments/${commentId}`).then((r) => r.data),

  // Reactions
  toggleReaction: (postId: string, type: 'like' | 'dislike' | 'love' | 'laugh' | 'insightful') =>
    apiClient.post(`/blog/posts/${postId}/reactions`, { type }).then((r) => r.data.data),

  getMyReaction: (postId: string) =>
    apiClient.get(`/blog/posts/${postId}/reactions/me`).then((r) => r.data.data),
};
