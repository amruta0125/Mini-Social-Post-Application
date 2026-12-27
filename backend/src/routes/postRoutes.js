import { Router } from 'express';
import {
  createPost,
  getPosts,
  deletePost,
  likePost,
  unlikePost,
  addComment,
} from '../controllers/postController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = Router();

router.get('/', getPosts);
router.post('/', protect, createPost);
router.delete('/:id', protect, deletePost);
router.post('/:id/like', protect, likePost);
router.delete('/:id/like', protect, unlikePost);
router.post('/:id/comments', protect, addComment);

export default router;
