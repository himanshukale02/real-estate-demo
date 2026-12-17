import React from 'react';
import { RotateCcw, SlidersHorizontal } from 'lucide-react';

const BUDGET_PRESETS = [
  { label: 'Any Budget', min: '', max: '' },
  { label: 'Under ₹1 Cr', min: '', max: '10000000' },
  { label: '₹1 Cr – ₹2 Cr', min: '10000000', max: '20000000' },
  { label: '₹2 Cr – ₹4 Cr', min: '20000000', max: '40000000' },
  { label: '₹4 Cr+', min: '40000000', max: '' },
];

export default function FilterSidebar({
  filters,
  setFilters,
  meta,
  onReset,
  activeFilterCount,
}) {
  const toggleBhk = (bhk) => {
    setFilters((prev) => ({
      ...prev,
      bhk: prev.bhk.includes(bhk) ? prev.bhk.filter((b) => b !== bhk) : [...prev.bhk, bhk],
    }));
  };

  const toggleAmenity = (amenity) => {
    setFilters((prev) => ({
      ...prev,
      amenities: prev.amenities.includes(amenity)
        ? prev.amenities.filter((a) => a !== amenity)
        : [...prev.amenities, amenity],
    }));
  };

  return (
    <aside className="filter-panel" aria-label="Property Filters">
      <div className="filter-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <SlidersHorizontal size={18} color="var(--accent)" />
          <h3>Filter Flats</h3>
        </div>
        {activeFilterCount > 0 && (
          <button type="button" className="btn btn-ghost btn-sm" onClick={onReset}>
            <RotateCcw size={14} />
            Reset ({activeFilterCount})
          </button>
        )}
      </div>

      <div className="filter-group">
        <div className="filter-label">City</div>
        <div className="pill-grid">
          {['All', ...meta.cities].map((city) => (
            <button
              key={city}
              type="button"
              className={`chip ${filters.city === city ? 'active' : ''}`}
              onClick={() => setFilters((prev) => ({ ...prev, city, location: 'All' }))}
            >
              {city}
            </button>
          ))}
        </div>
      </div>

      <div className="filter-group">
        <div className="filter-label">Location / Neighborhood</div>
        <select
          className="field-select"
          value={filters.location}
          onChange={(e) => setFilters((prev) => ({ ...prev, location: e.target.value }))}
          aria-label="Location filter"
        >
          <option value="All">All Neighborhoods</option>
          {meta.locations.map((loc) => (
            <option key={loc} value={loc}>
              {loc}
            </option>
          ))}
        </select>
      </div>

      <div className="filter-group">
        <div className="filter-label">
          <span>Configuration (BHK)</span>
        </div>
        <div className="pill-grid">
          {meta.bhkOptions.map((bhk) => (
            <button
              key={bhk}
              type="button"
              className={`chip ${filters.bhk.includes(bhk) ? 'active' : ''}`}
              onClick={() => toggleBhk(bhk)}
            >
              {bhk}
            </button>
          ))}
        </div>
      </div>

      <div className="filter-group">
        <div className="filter-label">Budget Range</div>
        <div className="pill-grid">
          {BUDGET_PRESETS.map((preset) => {
            const isSelected =
              filters.minPrice === preset.min && filters.maxPrice === preset.max;
            return (
              <button
                key={preset.label}
                type="button"
                className={`chip ${isSelected ? 'active' : ''}`}
                onClick={() =>
                  setFilters((prev) => ({
                    ...prev,
                    minPrice: preset.min,
                    maxPrice: preset.max,
                  }))
                }
              >
                {preset.label}
              </button>
            );
          })}
        </div>
        <div className="budget-inputs">
          <input
            type="number"
            className="field-input"
            placeholder="Min (₹)"
            value={filters.minPrice}
            onChange={(e) => setFilters((prev) => ({ ...prev, minPrice: e.target.value }))}
            aria-label="Minimum price in INR"
          />
          <input
            type="number"
            className="field-input"
            placeholder="Max (₹)"
            value={filters.maxPrice}
            onChange={(e) => setFilters((prev) => ({ ...prev, maxPrice: e.target.value }))}
            aria-label="Maximum price in INR"
          />
        </div>
      </div>

      <div className="filter-group">
        <div className="filter-label">Furnishing</div>
        <select
          className="field-select"
          value={filters.furnishing}
          onChange={(e) => setFilters((prev) => ({ ...prev, furnishing: e.target.value }))}
          aria-label="Furnishing filter"
        >
          <option value="All">Any Furnishing</option>
          <option value="Fully Furnished">Fully Furnished</option>
          <option value="Semi-Furnished">Semi-Furnished</option>
          <option value="Unfurnished">Unfurnished</option>
        </select>
      </div>

      <div className="filter-group" style={{ marginBottom: 0 }}>
        <div className="filter-label">
          <span>Amenities</span>
          {filters.amenities.length > 0 && (
            <span style={{ color: 'var(--accent)', fontSize: 11 }}>
              {filters.amenities.length} selected
            </span>
          )}
        </div>
        <div className="amenity-list">
          {meta.amenities.map((amenity) => (
            <label key={amenity} className="checkbox-row">
              <input
                type="checkbox"
                checked={filters.amenities.includes(amenity)}
                onChange={() => toggleAmenity(amenity)}
              />
              <span>{amenity}</span>
            </label>
          ))}
        </div>
      </div>
    </aside>
  );
}
