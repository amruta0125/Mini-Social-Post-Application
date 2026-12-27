import mongoose from 'mongoose';

const likeSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'User reference is required for a like'],
    },
    username: {
      type: String,
      required: [true, 'Username is required for a like'],
      trim: true,
      lowercase: true,
    },
  },
  { _id: false }
);

const commentSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'User reference is required for a comment'],
    },
    username: {
      type: String,
      required: [true, 'Username is required for a comment'],
      trim: true,
      lowercase: true,
    },
    text: {
      type: String,
      required: [true, 'Comment text is required'],
      trim: true,
      maxlength: [1000, 'Comment cannot exceed 1000 characters'],
    },
  },
  {
    timestamps: true,
  }
);

const postSchema = new mongoose.Schema(
  {
    author: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Post author is required'],
    },
    content: {
      type: String,
      trim: true,
      maxlength: [2000, 'Post content cannot exceed 2000 characters'],
      default: '',
    },
    imageUrl: {
      type: String,
      trim: true,
      default: '',
    },
    // Duplicate likes from the same user will be prevented in application logic
    // during the engagement phase.
    likes: {
      type: [likeSchema],
      default: [],
    },
    comments: {
      type: [commentSchema],
      default: [],
    },
  },
  {
    timestamps: true,
  }
);

// Ensure a post contains at least text content or an image URL.
postSchema.pre('validate', function () {
  const hasContent = typeof this.content === 'string' && this.content.trim().length > 0;
  const hasImage = typeof this.imageUrl === 'string' && this.imageUrl.trim().length > 0;

  if (!hasContent && !hasImage) {
    this.invalidate(
      'content',
      'A post must contain at least text content or an image.'
    );
  }
});

const Post = mongoose.model('Post', postSchema);

export default Post;
