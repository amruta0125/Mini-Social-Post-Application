import { useRef, useState } from 'react';
import { Alert, Button, Form, Spinner } from 'react-bootstrap';
import { Camera, SendFill, X } from 'react-bootstrap-icons';

const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
const MAX_ORIGINAL_BYTES = 10 * 1024 * 1024; // 10 MB before compression
const MAX_COMPRESSED_CHARS = 4.5 * 1024 * 1024; // Safe under backend's 5 MB JSON limit
const MAX_IMAGE_WIDTH = 1000;
const JPEG_QUALITY = 0.8;

/**
 * Compresses an uploaded image file using an offscreen canvas.
 * Resizes images wider than 1000px and exports as JPEG (quality 0.8).
 */
function compressImage(file) {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();

    img.onload = () => {
      try {
        let { width, height } = img;
        if (width > MAX_IMAGE_WIDTH) {
          height = Math.round((height * MAX_IMAGE_WIDTH) / width);
          width = MAX_IMAGE_WIDTH;
        }

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;

        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);

        const dataUrl = canvas.toDataURL('image/jpeg', JPEG_QUALITY);
        URL.revokeObjectURL(objectUrl);

        if (dataUrl.length > MAX_COMPRESSED_CHARS) {
          reject(new Error('Compressed image is still too large. Please pick a smaller image.'));
          return;
        }

        resolve(dataUrl);
      } catch {
        URL.revokeObjectURL(objectUrl);
        reject(new Error('Could not process the selected image.'));
      }
    };

    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error('Invalid or corrupted image file.'));
    };

    img.src = objectUrl;
  });
}

function PostComposer({ isAuthenticated, onCreatePost, onRequireLogin, inputRef }) {
  const [content, setContent] = useState('');
  const [imagePreview, setImagePreview] = useState('');
  const [compressing, setCompressing] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const fileInputRef = useRef(null);

  const handleImageChange = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setError('');

    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
      setError('Please select a valid image file (JPEG, PNG, WebP, or GIF).');
      event.target.value = '';
      return;
    }

    if (file.size > MAX_ORIGINAL_BYTES) {
      setError('Image is too large. Maximum allowed file size is 10 MB.');
      event.target.value = '';
      return;
    }

    setCompressing(true);
    try {
      const compressedDataUrl = await compressImage(file);
      setImagePreview(compressedDataUrl);
    } catch (err) {
      setError(err.message || 'Failed to prepare image.');
      event.target.value = '';
    } finally {
      setCompressing(false);
    }
  };

  const handleRemoveImage = () => {
    setImagePreview('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');

    if (!isAuthenticated) {
      onRequireLogin('Please log in to create a post.');
      return;
    }

    const trimmed = content.trim();
    if (!trimmed && !imagePreview) {
      setError('Please enter some text or choose an image to post.');
      return;
    }

    setSubmitting(true);
    try {
      await onCreatePost({
        content: trimmed,
        imageUrl: imagePreview,
      });
      setContent('');
      handleRemoveImage();
    } catch (err) {
      setError(err.message || 'Failed to create post. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const isDisabled =
    !isAuthenticated ||
    compressing ||
    submitting ||
    (!content.trim() && !imagePreview);

  return (
    <section className="social-card p-3 mb-3" aria-label="Create a new post">
      <div className="d-flex align-items-center justify-content-between mb-2">
        <h2 className="composer-title">Create Post</h2>
      </div>

      {!isAuthenticated && (
        <Alert variant="primary" className="py-2 px-3 small d-flex align-items-center justify-content-between gap-2 mb-2">
          <span>Log in to share posts, like, and comment.</span>
          <Button
            variant="primary"
            size="sm"
            className="header-auth-btn"
            onClick={() => onRequireLogin()}
          >
            Login
          </Button>
        </Alert>
      )}

      {error && (
        <Alert variant="danger" className="py-2 px-3 small mb-2">
          {error}
        </Alert>
      )}

      <Form onSubmit={handleSubmit}>
        <Form.Control
          ref={inputRef}
          as="textarea"
          rows={3}
          className="composer-textarea"
          placeholder={
            isAuthenticated
              ? "What's on your mind?"
              : 'Log in to write a post...'
          }
          value={content}
          onChange={(e) => {
            setContent(e.target.value);
            if (error) setError('');
          }}
          disabled={!isAuthenticated || submitting}
        />

        {compressing && (
          <div className="small text-muted d-flex align-items-center gap-2 mb-2">
            <Spinner size="sm" animation="border" />
            <span>Compressing image...</span>
          </div>
        )}

        {imagePreview && (
          <div className="composer-preview-wrap mb-2">
            <img
              src={imagePreview}
              alt="Selected upload preview"
              className="composer-preview-img"
            />
            <button
              type="button"
              className="composer-remove-img"
              onClick={handleRemoveImage}
              aria-label="Remove selected image"
              disabled={submitting}
            >
              <X size={18} />
            </button>
          </div>
        )}

        <div className="composer-toolbar">
          <div>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif"
              className="d-none"
              onChange={handleImageChange}
              disabled={!isAuthenticated || compressing || submitting}
            />
            <button
              type="button"
              className="composer-upload-btn"
              onClick={() => fileInputRef.current?.click()}
              disabled={!isAuthenticated || compressing || submitting}
            >
              <Camera size={20} />
              <span>Add Photo</span>
            </button>
          </div>

          <button
            type="submit"
            className="composer-submit-btn"
            disabled={isDisabled}
          >
            {submitting ? (
              <>
                <Spinner size="sm" animation="border" />
                <span>Posting...</span>
              </>
            ) : (
              <>
                <SendFill size={14} />
                <span>Post</span>
              </>
            )}
          </button>
        </div>
      </Form>
    </section>
  );
}

export default PostComposer;
