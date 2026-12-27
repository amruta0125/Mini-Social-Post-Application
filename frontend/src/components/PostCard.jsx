import { useState } from 'react';
import { Alert, Button, Form, Spinner } from 'react-bootstrap';
import {
  HandThumbsUp,
  HandThumbsUpFill,
  Chat,
  Share,
  Trash,
} from 'react-bootstrap-icons';
import {
  formatRelativeTime,
  getAvatarColor,
  getInitials,
} from '../utils/formatters.js';

function PostCard({
  post,
  currentUser,
  onToggleLike,
  onAddComment,
  onDeletePost,
  onRequireLogin,
}) {
  const [showComments, setShowComments] = useState(true);
  const [commentText, setCommentText] = useState('');
  const [liking, setLiking] = useState(false);
  const [commenting, setCommenting] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [cardError, setCardError] = useState('');

  const authorName = post.author?.name || 'Unknown User';
  const authorUsername = post.author?.username || 'user';
  const authorId = post.author?.id;
  const authorProfileImage = post.author?.profileImage || '';

  const isOwner = Boolean(
    currentUser && authorId && String(authorId) === String(currentUser.id)
  );

  const likesList = Array.isArray(post.likes) ? post.likes : [];
  const commentsList = Array.isArray(post.comments) ? post.comments : [];
  const likesCount =
    typeof post.likesCount === 'number' ? post.likesCount : likesList.length;
  const commentsCount =
    typeof post.commentsCount === 'number'
      ? post.commentsCount
      : commentsList.length;
  const sharesCount = typeof post.shares === 'number' ? post.shares : 0;

  const isLiked = Boolean(
    currentUser &&
      likesList.some(
        (like) =>
          String(like.user) === String(currentUser.id) ||
          like.username === currentUser.username
      )
  );

  const handleLikeClick = async () => {
    setCardError('');
    if (!currentUser) {
      onRequireLogin('Please log in to like posts.');
      return;
    }

    setLiking(true);
    try {
      await onToggleLike(post.id, isLiked);
    } catch (err) {
      setCardError(err.message || 'Could not update like status.');
    } finally {
      setLiking(false);
    }
  };

  const handleCommentSubmit = async (event) => {
    event.preventDefault();
    setCardError('');

    if (!currentUser) {
      onRequireLogin('Please log in to add a comment.');
      return;
    }

    const trimmed = commentText.trim();
    if (!trimmed) return;

    setCommenting(true);
    try {
      await onAddComment(post.id, trimmed);
      setCommentText('');
      setShowComments(true);
    } catch (err) {
      setCardError(err.message || 'Could not post comment.');
    } finally {
      setCommenting(false);
    }
  };

  const handleDeleteClick = async () => {
    setCardError('');
    const confirmed = window.confirm('Are you sure you want to delete this post?');
    if (!confirmed) return;

    setDeleting(true);
    try {
      await onDeletePost(post.id);
    } catch (err) {
      setCardError(err.message || 'Could not delete post.');
      setDeleting(false);
    }
  };

  return (
    <article className="social-card p-3 mb-3">
      {/* Author Header */}
      <div className="d-flex align-items-start justify-content-between gap-2 mb-2">
        <div className="d-flex align-items-center gap-2">
          {authorProfileImage ? (
            <img
              src={authorProfileImage}
              alt={authorName}
              className="post-avatar"
              style={{ objectFit: 'cover' }}
            />
          ) : (
            <div
              className="post-avatar"
              style={{ backgroundColor: getAvatarColor(authorUsername) }}
              aria-hidden="true"
            >
              {getInitials(authorName)}
            </div>
          )}
          <div>
            <div className="post-author-name">{authorName}</div>
            <div className="post-handle">@{authorUsername}</div>
            <div className="post-time">{formatRelativeTime(post.createdAt)}</div>
          </div>
        </div>

        {isOwner && (
          <button
            type="button"
            className="btn btn-sm btn-link text-muted p-1 text-decoration-none d-inline-flex align-items-center gap-1"
            onClick={handleDeleteClick}
            disabled={deleting}
            aria-label="Delete post"
            title="Delete post"
          >
            {deleting ? (
              <Spinner size="sm" animation="border" />
            ) : (
              <>
                <Trash size={15} />
                <span className="small">Delete</span>
              </>
            )}
          </button>
        )}
      </div>

      {cardError && (
        <Alert variant="danger" className="py-1 px-2 small mb-2">
          {cardError}
        </Alert>
      )}

      {/* Post Content */}
      {post.content && <p className="post-content-text">{post.content}</p>}

      {post.imageUrl && (
        <div className="post-image-wrap">
          <img
            src={post.imageUrl}
            alt={`Post by @${authorUsername}`}
            className="post-image"
          />
        </div>
      )}

      {/* Usernames of People Who Liked */}
      {likesList.length > 0 && (
        <div className="post-liked-by">
          Liked by{' '}
          <strong>
            {likesList.map((like) => `@${like.username}`).join(', ')}
          </strong>
        </div>
      )}

      {/* Action Row */}
      <div className="post-actions">
        <button
          type="button"
          className={`post-action-btn ${isLiked ? 'liked' : ''}`}
          onClick={handleLikeClick}
          disabled={liking}
        >
          {isLiked ? <HandThumbsUpFill size={17} /> : <HandThumbsUp size={17} />}
          <span>
            {isLiked ? 'Liked' : 'Like'} ({likesCount})
          </span>
        </button>

        <button
          type="button"
          className="post-action-btn"
          onClick={() => setShowComments((prev) => !prev)}
        >
          <Chat size={16} />
          <span>Comments ({commentsCount})</span>
        </button>

        <span className="post-share-stat" title="Share count">
          <Share size={15} />
          <span>{sharesCount}</span>
        </span>
      </div>

      {/* Comments Section */}
      {showComments && (
        <div className="comments-section">
          {commentsList.length === 0 ? (
            <p className="text-muted small mb-2">
              No comments yet. Be the first to comment.
            </p>
          ) : (
            <div className="mb-2">
              {commentsList.map((comment) => (
                <div key={comment.id || comment._id} className="comment-item">
                  <div className="d-flex align-items-center justify-content-between gap-2">
                    <span className="comment-username">@{comment.username}</span>
                    <span className="comment-time">
                      {formatRelativeTime(comment.createdAt)}
                    </span>
                  </div>
                  <p className="comment-text">{comment.text}</p>
                </div>
              ))}
            </div>
          )}

          {currentUser ? (
            <Form onSubmit={handleCommentSubmit} className="d-flex gap-2">
              <Form.Control
                type="text"
                className="comment-input"
                placeholder="Write a comment..."
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                disabled={commenting}
              />
              <Button
                type="submit"
                className="comment-send-btn"
                disabled={commenting || !commentText.trim()}
              >
                {commenting ? (
                  <Spinner size="sm" animation="border" />
                ) : (
                  'Post'
                )}
              </Button>
            </Form>
          ) : (
            <p className="text-muted small mb-0">
              <button
                type="button"
                className="auth-link-btn small"
                onClick={() => onRequireLogin('Please log in to add a comment.')}
              >
                Log in
              </button>{' '}
              to add a comment.
            </p>
          )}
        </div>
      )}
    </article>
  );
}

export default PostCard;
