import React from 'react';
import { MapPin, Search, ShieldCheck, Sparkles } from 'lucide-react';
import { formatPriceINR } from '../utils/format.js';

const QUICK_BHK = ['1 BHK', '2 BHK', '3 BHK'];

export default function HeroSection({
  searchQuery,
  onSearchChange,
  selectedLocation,
  onLocationChange,
  locations,
  selectedBhks,
  onToggleBhk,
  totalCount,
  featuredProperty,
  onViewFeatured,
  onJumpToListings,
}) {
  return (
    <section id="top" className="hero">
      <div className="container hero-grid">
        <div>
          <div className="eyebrow">
            <Sparkles size={14} />
            Direct Developer Flats &bull; Zero Brokerage
          </div>
          <h1>
            Discover flats crafted for <em>sunlight, space,</em> and quiet living.
          </h1>
          <p className="hero-lead">
            Filter verified 1 BHK, 2 BHK, and 3 BHK residences by neighborhood and amenities,
            shortlist favorites in your wishlist to compare side-by-side, and book private tours in
            seconds.
          </p>

          <div className="hero-search-card">
            <div className="hero-search-row">
              <div className="input-box">
                <Search size={17} color="var(--ink-muted)" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => onSearchChange(e.target.value)}
                  placeholder="Search flat, street, or city..."
                  aria-label="Search properties"
                />
              </div>

              <div className="input-box">
                <MapPin size={17} color="var(--ink-muted)" />
                <select
                  value={selectedLocation}
                  onChange={(e) => onLocationChange(e.target.value)}
                  aria-label="Filter by location"
                >
                  <option value="All">All Locations</option>
                  {locations.map((loc) => (
                    <option key={loc} value={loc}>
                      {loc}
                    </option>
                  ))}
                </select>
              </div>

              <button type="button" className="btn btn-primary" onClick={onJumpToListings}>
                Explore Flats
              </button>
            </div>

            <div className="hero-quick-bhk">
              <span className="hero-quick-label">Configuration:</span>
              {QUICK_BHK.map((bhk) => {
                const active = selectedBhks.includes(bhk);
                return (
                  <button
                    key={bhk}
                    type="button"
                    className={`chip ${active ? 'active' : ''}`}
                    onClick={() => onToggleBhk(bhk)}
                  >
                    {bhk}
                  </button>
                );
              })}
              <span
                style={{
                  marginLeft: 'auto',
                  fontSize: 12.5,
                  color: 'var(--ink-muted)',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 5,
                }}
              >
                <ShieldCheck size={15} color="var(--accent)" />
                RERA-approved &bull; Zero brokerage
              </span>
            </div>
          </div>

          <div className="hero-stats">
            <div>
              <div className="stat-val">{totalCount}+</div>
              <div className="stat-lbl">Curated Flats Listed</div>
            </div>
            <div>
              <div className="stat-val">{locations.length}</div>
              <div className="stat-lbl">Prime Neighborhoods</div>
            </div>
            <div>
              <div className="stat-val">1-Click</div>
              <div className="stat-lbl">Side-by-Side Comparison</div>
            </div>
          </div>
        </div>

        <div className="hero-visual">
          <div className="hero-image-frame">
            <img
              src={featuredProperty?.image || '/images/flat-bandra-2bhk.jpg'}
              alt={featuredProperty?.title || 'Sunlit luxury flat interior'}
            />
          </div>
          {featuredProperty && (
            <div className="hero-floating-card">
              <div className="hero-floating-tag">Featured Residence</div>
              <div className="hero-floating-title">{featuredProperty.title}</div>
              <div className="hero-floating-meta">
                {featuredProperty.location}, {featuredProperty.city} &bull; {featuredProperty.bhk}{' '}
                &bull; {formatPriceINR(featuredProperty.price)}
              </div>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                style={{ marginTop: 10 }}
                onClick={() => onViewFeatured(featuredProperty)}
              >
                Inspect Residence
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
