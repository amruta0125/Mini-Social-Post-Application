import { FEED_FILTERS } from '../utils/constants.js';

function FeedFilters({ activeFilter, onFilterChange }) {
  return (
    <div className="filter-strip mb-3" role="tablist" aria-label="Feed filters">
      {FEED_FILTERS.map((filter) => {
        const isActive = activeFilter === filter.key;
        return (
          <button
            key={filter.key}
            type="button"
            role="tab"
            aria-selected={isActive}
            className={`filter-pill ${isActive ? 'active' : ''}`}
            onClick={() => onFilterChange(filter.key)}
          >
            {filter.label}
          </button>
        );
      })}
    </div>
  );
}

export default FeedFilters;
