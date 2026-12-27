import mongoose from 'mongoose';
import Post from '../models/Post.js';

/**
 * Formats a post document with safe author details and engagement counts.
 */
function formatPost(post) {
  const author =
    post.author && typeof post.author === 'object' && 'username' in post.author
      ? {
          id: post.author._id,
          name: post.author.name,
          username: post.author.username,
          profileImage: post.author.profileImage || '',
        }
      : post.author;

  return {
    id: post._id,
    author,
    content: post.content,
    imageUrl: post.imageUrl,
    likesCount: post.likes.length,
    commentsCount: post.comments.length,
    likes: post.likes,
    comments: post.comments,
    createdAt: post.createdAt,
    updatedAt: post.updatedAt,
  };
}

/**
 * POST /api/posts
 * Creates a new post belonging to the authenticated user (protected).
 */
export async function createPost(req, res, next) {
  try {
    const content = typeof req.body.content === 'string' ? req.body.content.trim() : '';
    const imageUrl = typeof req.body.imageUrl === 'string' ? req.body.imageUrl.trim() : '';

    if (!content && !imageUrl) {
      const error = new Error('A post must contain at least text content or an image.');
      error.statusCode = 400;
      return next(error);
    }

    const post = await Post.create({
      author: req.user._id,
      content,
      imageUrl,
    });

    await post.populate('author', 'name username profileImage');

    return res.status(201).json({
      success: true,
      message: 'Post created successfully.',
      post: formatPost(post),
    });
  } catch (error) {
    return next(error);
  }
}

/**
 * GET /api/posts
 * Returns public posts from all users, sorted newest first with pagination.
 */
export async function getPosts(req, res, next) {
  try {
    const parsedPage = Number.parseInt(req.query.page, 10);
    const parsedLimit = Number.parseInt(req.query.limit, 10);

    const page = Number.isNaN(parsedPage) || parsedPage < 1 ? 1 : parsedPage;
    const limit =
      Number.isNaN(parsedLimit) || parsedLimit < 1
        ? 10
        : Math.min(parsedLimit, 50);

    const skip = (page - 1) * limit;

    const [totalPosts, posts] = await Promise.all([
      Post.countDocuments(),
      Post.find()
        .populate('author', 'name username profileImage')
        .sort({ createdAt: -1, _id: -1 })
        .skip(skip)
        .limit(limit),
    ]);

    const totalPages = totalPosts === 0 ? 0 : Math.ceil(totalPosts / limit);

    return res.status(200).json({
      success: true,
      posts: posts.map(formatPost),
      pagination: {
        currentPage: page,
        limit,
        totalPages,
        totalPosts,
        hasNextPage: page < totalPages,
        hasPrevPage: page > 1 && totalPages > 0,
      },
    });
  } catch (error) {
    return next(error);
  }
}

/**
 * DELETE /api/posts/:id
 * Deletes a post owned by the authenticated user (protected).
 */
export async function deletePost(req, res, next) {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      const error = new Error('Invalid post ID.');
      error.statusCode = 400;
      return next(error);
    }

    const post = await Post.findById(id);

    if (!post) {
      const error = new Error('Post not found.');
      error.statusCode = 404;
      return next(error);
    }

    if (post.author.toString() !== req.user._id.toString()) {
      const error = new Error('You are not authorized to delete this post.');
      error.statusCode = 403;
      return next(error);
    }

    await post.deleteOne();

    return res.status(200).json({
      success: true,
      message: 'Post deleted successfully.',
      postId: post._id,
    });
  } catch (error) {
    return next(error);
  }
}

/**
 * POST /api/posts/:id/like
 * Adds the authenticated user's like to a post (prevents duplicate likes).
 */
export async function likePost(req, res, next) {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      const error = new Error('Invalid post ID.');
      error.statusCode = 400;
      return next(error);
    }

    // Atomically push the like only if this user has not already liked the post.
    // Identity always comes from req.user, never from the request body.
    let post = await Post.findOneAndUpdate(
      { _id: id, 'likes.user': { $ne: req.user._id } },
      {
        $push: {
          likes: {
            user: req.user._id,
            username: req.user.username,
          },
        },
      },
      { returnDocument: 'after' }
    );

    let alreadyLiked = false;

    if (!post) {
      post = await Post.findById(id);
      if (!post) {
        const error = new Error('Post not found.');
        error.statusCode = 404;
        return next(error);
      }
      alreadyLiked = true;
    }

    return res.status(200).json({
      success: true,
      message: alreadyLiked ? 'Post already liked.' : 'Post liked successfully.',
      postId: post._id,
      likesCount: post.likes.length,
      isLiked: true,
    });
  } catch (error) {
    return next(error);
  }
}

/**
 * DELETE /api/posts/:id/like
 * Removes only the authenticated user's like from a post (safe to repeat).
 */
export async function unlikePost(req, res, next) {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      const error = new Error('Invalid post ID.');
      error.statusCode = 400;
      return next(error);
    }

    const post = await Post.findByIdAndUpdate(
      id,
      { $pull: { likes: { user: req.user._id } } },
      { returnDocument: 'after' }
    );

    if (!post) {
      const error = new Error('Post not found.');
      error.statusCode = 404;
      return next(error);
    }

    return res.status(200).json({
      success: true,
      message: 'Post unliked successfully.',
      postId: post._id,
      likesCount: post.likes.length,
      isLiked: false,
    });
  } catch (error) {
    return next(error);
  }
}

/**
 * POST /api/posts/:id/comments
 * Appends a comment authored by the authenticated user to a post.
 */
export async function addComment(req, res, next) {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      const error = new Error('Invalid post ID.');
      error.statusCode = 400;
      return next(error);
    }

    const text = typeof req.body.text === 'string' ? req.body.text.trim() : '';

    if (!text) {
      const error = new Error('Comment text is required.');
      error.statusCode = 400;
      return next(error);
    }

    const post = await Post.findById(id);

    if (!post) {
      const error = new Error('Post not found.');
      error.statusCode = 404;
      return next(error);
    }

    // Identity always comes from req.user, never from the request body.
    post.comments.push({
      user: req.user._id,
      username: req.user.username,
      text,
    });

    await post.save();

    const newComment = post.comments[post.comments.length - 1];

    return res.status(201).json({
      success: true,
      message: 'Comment added successfully.',
      postId: post._id,
      comment: {
        id: newComment._id,
        user: newComment.user,
        username: newComment.username,
        text: newComment.text,
        createdAt: newComment.createdAt,
        updatedAt: newComment.updatedAt,
      },
      commentsCount: post.comments.length,
    });
  } catch (error) {
    return next(error);
  }
}
