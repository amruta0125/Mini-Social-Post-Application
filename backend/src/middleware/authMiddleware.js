import User from '../models/User.js';
import { verifyToken } from '../utils/jwt.js';

/**
 * Protects routes by verifying the Bearer JWT in the Authorization header
 * and attaching the logged-in user (without password) to req.user.
 */
export async function protect(req, res, next) {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      const error = new Error('Not authorized. Please provide a Bearer token.');
      error.statusCode = 401;
      return next(error);
    }

    const token = authHeader.slice(7).trim();
    if (!token) {
      const error = new Error('Not authorized. Authentication token is missing.');
      error.statusCode = 401;
      return next(error);
    }

    const decoded = verifyToken(token);
    const user = await User.findById(decoded.userId);

    if (!user) {
      const error = new Error('Not authorized. User account no longer exists.');
      error.statusCode = 401;
      return next(error);
    }

    req.user = user;
    return next();
  } catch (error) {
    return next(error);
  }
}
