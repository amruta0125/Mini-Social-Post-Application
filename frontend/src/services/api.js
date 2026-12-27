

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';

export const TOKEN_STORAGE_KEY = 'mini_social_token';

/**
 * Helper to make JSON requests to the backend and attach JWT when present.
 */
async function request(endpoint, { method = 'GET', body, token } = {}) {
  const headers = {};
  const authToken = token ?? localStorage.getItem(TOKEN_STORAGE_KEY);

  if (body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }

  if (authToken) {
    headers.Authorization = `Bearer ${authToken}`;
  }

  let response;
  try {
    response = await fetch(`${API_BASE_URL}${endpoint}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new Error('Unable to reach the server. Please make sure the backend is running.');
  }

  let data = null;
  const contentType = response.headers.get('content-type') || '';
  if (contentType.includes('application/json')) {
    data = await response.json();
  }

  if (!response.ok) {
    const errorMessage =
      data?.message ||
      (response.status === 413
        ? 'Image is too large to upload. Please choose a smaller image.'
        : `Request failed with status ${response.status}.`);
    const error = new Error(errorMessage);
    error.status = response.status;
    throw error;
  }

  return data;
}

//  Authentication APIs 

export function registerUser({ name, username, email, password }) {
  return request('/auth/register', {
    method: 'POST',
    body: { name, username, email, password },
  });
}

export function loginUser({ email, password }) {
  return request('/auth/login', {
    method: 'POST',
    body: { email, password },
  });
}

export function fetchCurrentUser(token) {
  return request('/auth/me', {
    method: 'GET',
    token,
  });
}

//  Posts & Engagement APIs 

export function fetchPosts({ page = 1, limit = 10 } = {}) {
  return request(`/posts?page=${page}&limit=${limit}`, {
    method: 'GET',
  });
}

export function createPost({ content, imageUrl }) {
  return request('/posts', {
    method: 'POST',
    body: { content, imageUrl },
  });
}

export function deletePost(postId) {
  return request(`/posts/${postId}`, {
    method: 'DELETE',
  });
}

export function likePost(postId) {
  return request(`/posts/${postId}/like`, {
    method: 'POST',
  });
}

export function unlikePost(postId) {
  return request(`/posts/${postId}/like`, {
    method: 'DELETE',
  });
}

export function addComment(postId, text) {
  return request(`/posts/${postId}/comments`, {
    method: 'POST',
    body: { text },
  });
}
