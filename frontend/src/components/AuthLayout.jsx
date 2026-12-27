import { Globe2 } from 'react-bootstrap-icons';
import { APP_NAME } from '../utils/constants.js';

function AuthLayout({ title, subtitle, children, onBackToFeed }) {
  return (
    <div className="auth-wrapper">
      <div className="auth-card">
        <div className="text-center mb-4">
          <div className="auth-brand-badge" aria-hidden="true">
            <Globe2 size={24} />
          </div>
          <p className="small fw-semibold text-primary mb-1">{APP_NAME}</p>
          <h1 className="h4 fw-bold mb-1">{title}</h1>
          <p className="text-muted small mb-0">{subtitle}</p>
        </div>

        {children}

        <div className="text-center mt-3 pt-3 border-top">
          <button
            type="button"
            className="auth-link-btn small"
            onClick={onBackToFeed}
          >
            Back to Social Feed
          </button>
        </div>
      </div>
    </div>
  );
}

export default AuthLayout;
