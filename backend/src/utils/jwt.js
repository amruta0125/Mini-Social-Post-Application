import jwt from 'jsonwebtoken';


//Reads and validates JWT_SECRET from environment variables.
//Throws a clear configuration error instead of falling back to a hardcoded secret.

function getJwtSecret() {
  const secret = process.env.JWT_SECRET?.trim();

  if (!secret || secret === 'your_secret_key') {
    const error = new Error('JWT_SECRET is not configured in backend/.env.');
    error.statusCode = 500;
    throw error;
  }

  return secret;
}


//Generates a signed JWT containing the user's MongoDB ID.

export function generateToken(userId) {
  return jwt.sign({ userId }, getJwtSecret(), { expiresIn: '7d' });
}


// Verifies a JWT and returns its decoded payload.

export function verifyToken(token) {
  return jwt.verify(token, getJwtSecret());
}
