import { useRef } from 'react';
import { Alert, Button, Spinner } from 'react-bootstrap';
import { Plus } from 'react-bootstrap-icons';
import TopHeader from '../components/TopHeader.jsx';
import Navigation from '../components/Navigation.jsx';
import PostComposer from '../components/PostComposer.jsx';
import FeedFilters from '../components/FeedFilters.jsx';
import PostCard from '../components/PostCard.jsx';

function SocialFeedPage({
  user,
  isAuthenticated,
  posts,
  activeFilter,
  loading,
  loadingMore,
  error,
  notice,
  hasNextPage,
  onFilterChange,
  onCreatePost,
  onToggleLike,
  onAddComment,
  onDeletePost,
  onLoadMore,
  onRetry,
  onDismissNotice,
  onRequireLogin,
  onNavigate,
  onLogout,
}) {
  const composerInputRef = useRef(null);

  const handleFocusComposer = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    setTimeout(() => {
      composerInputRef.current?.focus();
    }, 200);
  };

  return (
    <div className="app-shell">
      <TopHeader user={user} onNavigate={onNavigate} onLogout={onLogout} />

      <div className="feed-layout">
        <Navigation />

        <main className="feed-column">
          {notice && (
            <Alert
              variant="info"
              dismissible
              onClose={onDismissNotice}
              className="py-2 px-3 small mb-3"
            >
              {notice}
            </Alert>
          )}

          <PostComposer
            isAuthenticated={isAuthenticated}
            onCreatePost={onCreatePost}
            onRequireLogin={onRequireLogin}
            inputRef={composerInputRef}
          />

          <FeedFilters
            activeFilter={activeFilter}
            onFilterChange={onFilterChange}
          />

          {error && (
            <Alert
              variant="danger"
              className="py-2 px-3 small d-flex align-items-center justify-content-between gap-2 mb-3"
            >
              <span>{error}</span>
              <Button variant="outline-danger" size="sm" onClick={onRetry}>
                Retry
              </Button>
            </Alert>
          )}

          {loading ? (
            <div className="social-card p-4 text-center text-muted">
              <Spinner animation="border" size="sm" className="me-2" />
              Loading posts...
            </div>
          ) : posts.length === 0 ? (
            <div className="social-card p-4 text-center text-muted">
              {error
                ? 'Could not display posts right now.'
                : 'No posts yet. Be the first to share something!'}
            </div>
          ) : (
            <>
              {posts.map((post) => (
                <PostCard
                  key={post.id}
                  post={post}
                  currentUser={user}
                  onToggleLike={onToggleLike}
                  onAddComment={onAddComment}
                  onDeletePost={onDeletePost}
                  onRequireLogin={onRequireLogin}
                />
              ))}

              {hasNextPage && (
                <div className="text-center my-3">
                  <Button
                    variant="outline-primary"
                    className="header-auth-btn px-4"
                    onClick={onLoadMore}
                    disabled={loadingMore}
                  >
                    {loadingMore ? (
                      <>
                        <Spinner size="sm" animation="border" className="me-2" />
                        Loading...
                      </>
                    ) : (
                      'Load More Posts'
                    )}
                  </Button>
                </div>
              )}
            </>
          )}
        </main>
      </div>

      {/* Mobile Floating Create Post Button */}
      <button
        type="button"
        className="fab-create-post"
        onClick={handleFocusComposer}
        aria-label="Create a post"
      >
        <Plus size={30} />
      </button>
    </div>
  );
}

export default SocialFeedPage;
