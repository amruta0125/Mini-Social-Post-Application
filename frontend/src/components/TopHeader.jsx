import { Button } from 'react-bootstrap';
import { APP_NAME } from '../utils/constants.js';
import { getAvatarColor, getInitials } from '../utils/formatters.js';

function TopHeader({ user, onNavigate, onLogout }) {
  return (
    <header className="app-header">
      <div className="app-header-inner">
        <div>
          <h1 className="app-header-title">Social</h1>
          <p className="app-header-subtitle d-none d-sm-block">{APP_NAME}</p>
        </div>

        <div className="d-flex align-items-center gap-2">
          {user ? (
            <>
              <span
                className="header-avatar d-none d-sm-inline-flex"
                style={{
                  backgroundColor: getAvatarColor(user.username),
                  color: '#ffffff',
                  borderColor: getAvatarColor(user.username),
                }}
                title={`${user.name} (@${user.username})`}
              >
                {getInitials(user.name)}
              </span>
              <span className="small fw-semibold text-secondary d-none d-md-inline">
                @{user.username}
              </span>
              <Button
                variant="outline-primary"
                size="sm"
                className="header-auth-btn"
                onClick={onLogout}
              >
                Logout
              </Button>
            </>
          ) : (
            <>
              <Button
                variant="outline-primary"
                size="sm"
                className="header-auth-btn"
                onClick={() => onNavigate('login')}
              >
                Login
              </Button>
              <Button
                variant="primary"
                size="sm"
                className="header-auth-btn"
                onClick={() => onNavigate('register')}
              >
                Register
              </Button>
            </>
          )}
        </div>
      </div>
    </header>
  );
}

export default TopHeader;
