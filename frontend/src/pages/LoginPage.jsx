import { useState } from 'react';
import { Alert, Button, Form, Spinner } from 'react-bootstrap';
import AuthLayout from '../components/AuthLayout.jsx';
import { useAuth } from '../context/AuthContext.jsx';

function LoginPage({ onNavigate, successMessage, infoMessage, onClearMessages }) {
  const { login } = useAuth();
  const [formData, setFormData] = useState({ email: '', password: '' });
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
    if (onClearMessages) onClearMessages();

    const email = formData.email.trim();
    const password = formData.password;

    if (!email || !password) {
      setError('Please enter both email and password.');
      return;
    }

    setSubmitting(true);
    try {
      await login({ email, password });
      onNavigate('social');
    } catch (err) {
      setError(err.message || 'Login failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout
      title="Welcome Back"
      subtitle="Sign in to continue to your social feed."
      onBackToFeed={() => {
        if (onClearMessages) onClearMessages();
        onNavigate('social');
      }}
    >
      {successMessage && (
        <Alert variant="success" className="py-2 small">
          {successMessage}
        </Alert>
      )}

      {infoMessage && !successMessage && (
        <Alert variant="info" className="py-2 small">
          {infoMessage}
        </Alert>
      )}

      {error && (
        <Alert variant="danger" className="py-2 small">
          {error}
        </Alert>
      )}

      <Form onSubmit={handleSubmit}>
        <Form.Group className="mb-3" controlId="loginEmail">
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

        <Form.Group className="mb-4" controlId="loginPassword">
          <Form.Label className="small fw-semibold">Password</Form.Label>
          <Form.Control
            type="password"
            name="password"
            className="auth-input"
            placeholder="Enter your password"
            value={formData.password}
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
              Logging in...
            </>
          ) : (
            'Login'
          )}
        </Button>

        <p className="text-center text-muted small mb-0">
          Don&apos;t have an account?{' '}
          <button
            type="button"
            className="auth-link-btn"
            onClick={() => {
              if (onClearMessages) onClearMessages();
              onNavigate('register');
            }}
          >
            Register
          </button>
        </p>
      </Form>
    </AuthLayout>
  );
}

export default LoginPage;
