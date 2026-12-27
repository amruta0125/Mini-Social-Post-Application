import { useCallback, useEffect, useMemo, useState } from 'react';
import LoginPage from './pages/LoginPage.jsx';
import RegisterPage from './pages/RegisterPage.jsx';
import SocialFeedPage from './pages/SocialFeedPage.jsx';
import { useAuth } from './context/AuthContext.jsx';
import {
  addComment,
  createPost,
  deletePost,
  fetchPosts,
  likePost,
  unlikePost,
} from './services/api.js';

const POSTS_PER_PAGE = 10;

function App() {
  const { user, isAuthenticated, logout } = useAuth();
  const [activePage, setActivePage] = useState('social');
  const [authSuccessMessage, setAuthSuccessMessage] = useState('');
  const [authInfoMessage, setAuthInfoMessage] = useState('');

  const [posts, setPosts] = useState([]);
  const [pagination, setPagination] = useState({
    currentPage: 1,
    totalPages: 0,
    totalPosts: 0,
    hasNextPage: false,
  });
  const [feedLoading, setFeedLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [feedError, setFeedError] = useState('');
  const [feedNotice, setFeedNotice] = useState('');
  const [activeFilter, setActiveFilter] = useState('all');

  const loadPosts = useCallback(async (page = 1, append = false) => {
    if (append) {
      setLoadingMore(true);
    } else {
      setFeedLoading(true);
    }
    setFeedError('');

    try {
      const data = await fetchPosts({ page, limit: POSTS_PER_PAGE });
      setPosts((prevPosts) => {
        if (!append) return data.posts;
        const existingIds = new Set(prevPosts.map((p) => p.id));
        const uniqueNewPosts = data.posts.filter((p) => !existingIds.has(p.id));
        return [...prevPosts, ...uniqueNewPosts];
      });
      setPagination(data.pagination);
    } catch (err) {
      setFeedError(err.message || 'Failed to load posts.');
    } finally {
      if (append) {
        setLoadingMore(false);
      } else {
        setFeedLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    loadPosts(1, false);
  }, [loadPosts]);

  const handleRegisterSuccess = (message) => {
    setAuthInfoMessage('');
    setAuthSuccessMessage(message);
    setActivePage('login');
  };

  const handleRequireLogin = (message) => {
    setAuthSuccessMessage('');
    setAuthInfoMessage(message || '');
    setActivePage('login');
  };

  const handleClearAuthMessages = () => {
    setAuthSuccessMessage('');
    setAuthInfoMessage('');
  };

  const handleLogout = () => {
    logout();
    setFeedNotice('You have been logged out.');
  };

  const handleCreatePost = async ({ content, imageUrl }) => {
    const data = await createPost({ content, imageUrl });
    setPosts((prevPosts) => [data.post, ...prevPosts]);
    setPagination((prev) => ({
      ...prev,
      totalPosts: prev.totalPosts + 1,
    }));
    setActiveFilter('all');
    setFeedNotice('Post published!');
  };

  const handleToggleLike = async (postId, currentlyLiked) => {
    if (!user) return;

    const data = currentlyLiked
      ? await unlikePost(postId)
      : await likePost(postId);

    setPosts((prevPosts) =>
      prevPosts.map((post) => {
        if (post.id !== postId) return post;

        const nextLikes = currentlyLiked
          ? post.likes.filter(
              (like) =>
                String(like.user) !== String(user.id) &&
                like.username !== user.username
            )
          : post.likes.some(
              (like) =>
                String(like.user) === String(user.id) ||
                like.username === user.username
            )
          ? post.likes
          : [...post.likes, { user: user.id, username: user.username }];

        return {
          ...post,
          likes: nextLikes,
          likesCount: data.likesCount,
        };
      })
    );
  };

  const handleAddComment = async (postId, text) => {
    const data = await addComment(postId, text);

    setPosts((prevPosts) =>
      prevPosts.map((post) =>
        post.id === postId
          ? {
              ...post,
              comments: [...post.comments, data.comment],
              commentsCount: data.commentsCount,
            }
          : post
      )
    );
  };

  const handleDeletePost = async (postId) => {
    await deletePost(postId);
    setPosts((prevPosts) => prevPosts.filter((post) => post.id !== postId));
    setPagination((prev) => ({
      ...prev,
      totalPosts: Math.max(0, prev.totalPosts - 1),
    }));
    setFeedNotice('Post deleted.');
  };

  const handleLoadMore = () => {
    if (pagination.hasNextPage && !loadingMore) {
      loadPosts(pagination.currentPage + 1, true);
    }
  };

  const filteredPosts = useMemo(() => {
    const list = [...posts];
    switch (activeFilter) {
      case 'for_you':
        return list.sort(
          (a, b) =>
            (b.likesCount ?? b.likes.length) +
            (b.commentsCount ?? b.comments.length) -
            ((a.likesCount ?? a.likes.length) +
              (a.commentsCount ?? a.comments.length))
        );
      case 'most_liked':
        return list.sort(
          (a, b) =>
            (b.likesCount ?? b.likes.length) - (a.likesCount ?? a.likes.length)
        );
      case 'most_commented':
        return list.sort(
          (a, b) =>
            (b.commentsCount ?? b.comments.length) -
            (a.commentsCount ?? a.comments.length)
        );
      case 'most_shared':
        return list.sort((a, b) => (b.shares ?? 0) - (a.shares ?? 0));
      case 'all':
      default:
        return list.sort(
          (a, b) =>
            new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        );
    }
  }, [posts, activeFilter]);

  if (activePage === 'login') {
    return (
      <LoginPage
        onNavigate={setActivePage}
        successMessage={authSuccessMessage}
        infoMessage={authInfoMessage}
        onClearMessages={handleClearAuthMessages}
      />
    );
  }

  if (activePage === 'register') {
    return (
      <RegisterPage
        onNavigate={setActivePage}
        onRegisterSuccess={handleRegisterSuccess}
      />
    );
  }

  return (
    <SocialFeedPage
      user={user}
      isAuthenticated={isAuthenticated}
      posts={filteredPosts}
      activeFilter={activeFilter}
      loading={feedLoading}
      loadingMore={loadingMore}
      error={feedError}
      notice={feedNotice}
      hasNextPage={pagination.hasNextPage}
      onFilterChange={setActiveFilter}
      onCreatePost={handleCreatePost}
      onToggleLike={handleToggleLike}
      onAddComment={handleAddComment}
      onDeletePost={handleDeletePost}
      onLoadMore={handleLoadMore}
      onRetry={() => loadPosts(1, false)}
      onDismissNotice={() => setFeedNotice('')}
      onRequireLogin={handleRequireLogin}
      onNavigate={setActivePage}
      onLogout={handleLogout}
    />
  );
}

export default App;
