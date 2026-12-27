import {
  HouseDoor,
  ClipboardCheck,
  Globe2,
  Trophy,
  ChatDots,
} from 'react-bootstrap-icons';
import { NAV_ITEMS } from '../utils/constants.js';

const ICON_MAP = {
  home: HouseDoor,
  tasks: ClipboardCheck,
  social: Globe2,
  leaderboard: Trophy,
  chat: ChatDots,
};


function Navigation() {
  return (
    <>
      {/* Desktop Left Sidebar */}
      <aside className="side-nav" aria-label="Main navigation">
        <nav>
          {NAV_ITEMS.map((item) => {
            const Icon = ICON_MAP[item.key];
            const isActive = item.key === 'social';

            return (
              <div
                key={item.key}
                className={`side-nav-item ${isActive ? 'active' : ''}`}
                aria-current={isActive ? 'page' : undefined}
              >
                <Icon size={20} />
                <span>{item.label}</span>
              </div>
            );
          })}
        </nav>
      </aside>

      {/* Mobile & Tablet Fixed Bottom Bar */}
      <nav className="bottom-nav" aria-label="Bottom navigation">
        {NAV_ITEMS.map((item) => {
          const Icon = ICON_MAP[item.key];
          const isActive = item.key === 'social';

          return (
            <div
              key={item.key}
              className={`bottom-nav-item ${isActive ? 'active' : ''}`}
              aria-current={isActive ? 'page' : undefined}
            >
              <Icon size={20} />
              <span>{item.label}</span>
            </div>
          );
        })}
      </nav>
    </>
  );
}

export default Navigation;
