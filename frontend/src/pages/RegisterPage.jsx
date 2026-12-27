import { useState } from 'react';
import { Alert, Button, Form, Spinner } from 'react-bootstrap';
import AuthLayout from '../components/AuthLayout.jsx';
import { useAuth } from '../context/AuthContext.jsx';

function RegisterPage({ onNavigate, onRegisterSuccess }) {
  const { register } = useAuth();
  const [formData, setFormData] = useState({
    fullName: '',
    username: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (error) setError('');
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');

    const name = formData.fullName.trim();
    const username = formData.username.trim().toLowerCase();
    const email = formData.email.trim().toLowerCase();
    const { password, confirmPassword } = formData;

    if (!name || !username || !email || !password || !confirmPassword) {
      setError('Please fill in all fields.');
      return;
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setSubmitting(true);
    try {
      await register({ name, username, email, password });
      onRegisterSuccess('Account created successfully! Please log in.');
    } catch (err) {
      setError(err.message || 'Registration failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout
      title="Create Account"
      subtitle="Join Mini Social Post Application."
      onBackToFeed={() => onNavigate('social')}
    >
      {error && (
        <Alert variant="danger" className="py-2 small">
          {error}
        </Alert>
      )}

      <Form onSubmit={handleSubmit}>
        <Form.Group className="mb-3" controlId="registerFullName">
          <Form.Label className="small fw-semibold">Full Name</Form.Label>
          <Form.Control
            type="text"
            name="fullName"
            className="auth-input"
            placeholder="Enter your full name"
            value={formData.fullName}
            onChange={handleChange}
            disabled={submitting}
            required
          />
        </Form.Group>

        <Form.Group className="mb-3" controlId="registerUsername">
          <Form.Label className="small fw-semibold">Username</Form.Label>
          <Form.Control
            type="text"
            name="username"
            className="auth-input"
            placeholder="e.g. john_doe"
            value={formData.username}
            onChange={handleChange}
            disabled={submitting}
            required
          />
        </Form.Group>

        <Form.Group className="mb-3" controlId="registerEmail">
          <Form.Label className="small fw-semibold">Email</Form.Label>
          <Form.Control
            type="email"
            name="email"
            className="auth-input"
            placeholder="you@example.com"
            value={formData.email}
            onChange={handleChange}
            disabled={submitting}
            required
          />
        </Form.Group>

        <Form.Group className="mb-3" controlId="registerPassword">
          <Form.Label className="small fw-semibold">Password</Form.Label>
          <Form.Control
            type="password"
            name="password"
            className="auth-input"
            placeholder="At least 6 characters"
            value={formData.password}
            onChange={handleChange}
            disabled={submitting}
            required
          />
        </Form.Group>

        <Form.Group className="mb-4" controlId="registerConfirmPassword">
          <Form.Label className="small fw-semibold">Confirm Password</Form.Label>
          <Form.Control
            type="password"
            name="confirmPassword"
            className="auth-input"
            placeholder="Re-enter your password"
            value={formData.confirmPassword}
            onChange={handleChange}
            disabled={submitting}
            required
          />
        </Form.Group>

        <Button
          type="submit"
          className="auth-submit-btn mb-3"
          disabled={submitting}
        >
          {submitting ? (
            <>
              <Spinner size="sm" animation="border" className="me-2" />
              Creating account...
            </>
          ) : (
            'Register'
          )}
        </Button>

        <p className="text-center text-muted small mb-0">
          Already have an account?{' '}
          <button
            type="button"
            className="auth-link-btn"
            onClick={() => onNavigate('login')}
          >
            Login
          </button>
        </p>
      </Form>
    </AuthLayout>
  );
}

export default RegisterPage;
