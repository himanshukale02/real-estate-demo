import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { ArrowUpDown, CheckCircle2, Heart, RotateCcw, X } from 'lucide-react';
import Navbar from './components/Navbar.jsx';
import HeroSection from './components/HeroSection.jsx';
import FilterSidebar from './components/FilterSidebar.jsx';
import PropertyCard from './components/PropertyCard.jsx';
import PropertyDetailModal from './components/PropertyDetailModal.jsx';
import VisitModal from './components/VisitModal.jsx';
import WishlistCompareModal from './components/WishlistCompareModal.jsx';
import AuthModal from './components/AuthModal.jsx';
import CustomerVisitsModal from './components/CustomerVisitsModal.jsx';
import OwnerPortal from './components/OwnerPortal.jsx';
import { apiRequest, getToken, setToken } from './utils/api.js';

const GUEST_WISHLIST_KEY = 'haven_guest_wishlist';

const INITIAL_FILTERS = {
  search: '',
  city: 'All',
  location: 'All',
  bhk: [],
  amenities: [],
  minPrice: '',
  maxPrice: '',
  furnishing: 'All',
  sort: 'featured',
};

export default function App() {
  const [user, setUser] = useState(null);
  const [allProperties, setAllProperties] = useState([]);
  const [filteredProperties, setFilteredProperties] = useState([]);
  const [meta, setMeta] = useState({
    locations: [],
    cities: [],
    bhkOptions: ['1 BHK', '2 BHK', '3 BHK', 'Studio', 'Penthouse'],
    amenities: [],
  });
  const [filters, setFilters] = useState(INITIAL_FILTERS);
  const [loadingProps, setLoadingProps] = useState(true);

  const [guestWishlist, setGuestWishlist] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(GUEST_WISHLIST_KEY) || '[]');
    } catch {
      return [];
    }
  });
  const [visits, setVisits] = useState([]);

  const [selectedProperty, setSelectedProperty] = useState(null);
  const [visitProperty, setVisitProperty] = useState(null);
  const [pendingVisitProperty, setPendingVisitProperty] = useState(null);
  const [wishlistOpen, setWishlistOpen] = useState(false);
  const [visitsOpen, setVisitsOpen] = useState(false);
  const [authModal, setAuthModal] = useState({ open: false, mode: 'login' });
  const [toast, setToast] = useState('');

  const showToast = useCallback((msg) => {
    setToast(msg);
  }, []);

  useEffect(() => {
    if (!toast) return undefined;
    const t = setTimeout(() => setToast(''), 3200);
    const isOwner = user?.role === 'owner';

  const handleOpenVisit = (prop) => {
    if (isOwner) {
      showToast('Site visit requests are only available for customer accounts.');
      return;
    }
    setVisitProperty(prop);
  };

  return () => clearTimeout(t);
  }, [toast]);

  const loadMetaAndCatalog = useCallback(async () => {
    const [metaRes, allRes] = await Promise.all([
      apiRequest('/meta'),
      apiRequest('/properties'),
    ]);
    setMeta(metaRes);
    setAllProperties(allRes.properties || []);
  }, []);

  const loadFilteredProperties = useCallback(async () => {
    setLoadingProps(true);
    try {
      const params = new URLSearchParams();
      if (filters.search) params.set('search', filters.search);
      if (filters.city !== 'All') params.set('city', filters.city);
      if (filters.location !== 'All') params.set('location', filters.location);
      if (filters.bhk.length > 0) params.set('bhk', filters.bhk.join(','));
      if (filters.amenities.length > 0) params.set('amenities', filters.amenities.join(','));
      if (filters.minPrice !== '') params.set('minPrice', filters.minPrice);
      if (filters.maxPrice !== '') params.set('maxPrice', filters.maxPrice);
      if (filters.furnishing !== 'All') params.set('furnishing', filters.furnishing);
      if (filters.sort) params.set('sort', filters.sort);

      const data = await apiRequest(`/properties?${params.toString()}`);
      setFilteredProperties(data.properties || []);
    } finally {
      setLoadingProps(false);
    }
  }, [filters]);

  const loadVisits = useCallback(async () => {
    if (!getToken()) {
      setVisits([]);
      return;
    }
    try {
      const data = await apiRequest('/visits');
      setVisits(data.visits || []);
    } catch {
      setVisits([]);
    }
  }, []);

  useEffect(() => {
    loadMetaAndCatalog();
  }, [loadMetaAndCatalog]);

  useEffect(() => {
    loadFilteredProperties();
  }, [loadFilteredProperties]);

  useEffect(() => {
    if (!getToken()) return;
    apiRequest('/auth/me')
      .then((res) => {
        setUser(res.user);
        return loadVisits();
      })
      .catch(() => {
        setToken('');
        setUser(null);
      });
  }, [loadVisits]);

  const wishlistIds = user ? user.wishlist || [] : guestWishlist;

  const wishlistedProperties = useMemo(
    () => allProperties.filter((p) => wishlistIds.includes(p.id)),
    [allProperties, wishlistIds]
  );

  const featuredProperty = useMemo(
    () => allProperties.find((p) => p.featured) || allProperties[0] || null,
    [allProperties]
  );

  const activeFilterCount = useMemo(() => {
    let count = 0;
    if (filters.search.trim()) count += 1;
    if (filters.city !== 'All') count += 1;
    if (filters.location !== 'All') count += 1;
    count += filters.bhk.length;
    count += filters.amenities.length;
    if (filters.minPrice !== '' || filters.maxPrice !== '') count += 1;
    if (filters.furnishing !== 'All') count += 1;
    return count;
  }, [filters]);

  const handleToggleWishlist = async (propertyId) => {
    if (!user) {
      const exists = guestWishlist.includes(propertyId);
      const next = exists
        ? guestWishlist.filter((id) => id !== propertyId)
        : [...guestWishlist, propertyId];
      setGuestWishlist(next);
      localStorage.setItem(GUEST_WISHLIST_KEY, JSON.stringify(next));
      showToast(
        exists
          ? 'Removed from wishlist.'
          : 'Saved to wishlist! Sign in anytime to sync across devices.'
      );
      return;
    }

    const res = await apiRequest('/wishlist/toggle', {
      method: 'POST',
      body: JSON.stringify({ propertyId }),
    });
    setUser((prev) => (prev ? { ...prev, wishlist: res.wishlist } : prev));
    showToast(res.added ? 'Added flat to your wishlist.' : 'Removed flat from your wishlist.');
  };

  const handleAuth = async (mode, payload) => {
    const endpoint = mode === 'register' ? '/auth/register' : '/auth/login';
    const data = await apiRequest(endpoint, {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    setToken(data.token);

    let activeUser = data.user;
    if (guestWishlist.length > 0 && activeUser.role === 'customer') {
      const synced = await apiRequest('/wishlist/sync', {
        method: 'POST',
        body: JSON.stringify({ propertyIds: guestWishlist }),
      });
      activeUser = { ...activeUser, wishlist: synced.wishlist };
      localStorage.removeItem(GUEST_WISHLIST_KEY);
      setGuestWishlist([]);
    }

    setUser(activeUser);
    setAuthModal({ open: false, mode: 'login' });
    await loadVisits();
    showToast(`Signed in as ${activeUser.name} (${activeUser.role === 'owner' ? 'developer' : activeUser.role})`);

    if (pendingVisitProperty) {
      setVisitProperty(pendingVisitProperty);
      setPendingVisitProperty(null);
    }
  };

  const handleLogout = async () => {
    try {
      await apiRequest('/auth/logout', { method: 'POST' });
    } catch {
      // ignore
    }
    setToken('');
    setUser(null);
    setVisits([]);
    showToast('Signed out.');
  };

  const handleSubmitVisit = async (payload) => {
    await apiRequest('/visits', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    await loadVisits();
    showToast('Visit request submitted!');
  };

  const handleUpdateVisitStatus = async (visitId, status) => {
    await apiRequest(`/visits/${visitId}`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });
    await loadVisits();
    showToast(`Visit status updated to ${status}.`);
  };

  const handleAddProperty = async (payload) => {
    await apiRequest('/properties', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    await Promise.all([loadMetaAndCatalog(), loadFilteredProperties()]);
    showToast('New flat added to the sales catalog!');
  };

  const handleUpdateProperty = async (id, patch) => {
    await apiRequest(`/properties/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(patch),
    });
    await Promise.all([loadMetaAndCatalog(), loadFilteredProperties()]);
    showToast('Listing updated.');
  };

  const handleDeleteProperty = async (id) => {
    await apiRequest(`/properties/${id}`, { method: 'DELETE' });
    await Promise.all([loadMetaAndCatalog(), loadFilteredProperties(), loadVisits()]);
    showToast('Listing deleted.');
  };

  const toggleHeroBhk = (bhk) => {
    setFilters((prev) => ({
      ...prev,
      bhk: prev.bhk.includes(bhk) ? prev.bhk.filter((b) => b !== bhk) : [...prev.bhk, bhk],
    }));
  };

  const jumpToSection = (id) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  const isOwner = user?.role === 'owner';

  const handleOpenVisit = (prop) => {
    if (isOwner) {
      showToast('Site visit requests are only available for customer accounts.');
      return;
    }
    setVisitProperty(prop);
  };

  return (
    <div>
      <Navbar
        user={user}
        wishlistCount={wishlistIds.length}
        visitsCount={visits.length}
        onOpenWishlist={() => setWishlistOpen(true)}
        onOpenVisits={() => setVisitsOpen(true)}
        onOpenAuth={(mode) => setAuthModal({ open: true, mode })}
        onLogout={handleLogout}
        onJumpOwner={() => jumpToSection('owner-portal')}
      />

      <HeroSection
        searchQuery={filters.search}
        onSearchChange={(search) => setFilters((prev) => ({ ...prev, search }))}
        selectedLocation={filters.location}
        onLocationChange={(location) => setFilters((prev) => ({ ...prev, location }))}
        locations={meta.locations}
        selectedBhks={filters.bhk}
        onToggleBhk={toggleHeroBhk}
        totalCount={allProperties.length}
        featuredProperty={featuredProperty}
        onViewFeatured={(prop) => setSelectedProperty(prop)}
        onJumpToListings={() => jumpToSection('listings')}
      />

      <section id="listings" className="listings-section">
        <div className="container">
          <div className="section-header">
            <div>
              <h2>Available Flats for Sale</h2>
              <p className="section-subtitle">
                Showing {filteredProperties.length} of {allProperties.length} curated residences.
                Save flats to your wishlist to compare side-by-side.
              </p>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => setWishlistOpen(true)}
              >
                <Heart size={15} color={wishlistIds.length ? 'var(--danger)' : undefined} />
                Compare Wishlist ({wishlistIds.length})
              </button>

              <div className="input-box" style={{ height: 38 }}>
                <ArrowUpDown size={14} color="var(--ink-muted)" />
                <select
                  value={filters.sort}
                  onChange={(e) => setFilters((prev) => ({ ...prev, sort: e.target.value }))}
                  aria-label="Sort flats"
                >
                  <option value="featured">Featured First</option>
                  <option value="price-asc">Price: Low to High</option>
                  <option value="price-desc">Price: High to Low</option>
                  <option value="area-desc">Area: Largest First</option>
                  <option value="newest">Newest Listed</option>
                </select>
              </div>
            </div>
          </div>

          <div className="catalog-layout">
            <FilterSidebar
              filters={filters}
              setFilters={setFilters}
              meta={meta}
              onReset={() => setFilters(INITIAL_FILTERS)}
              activeFilterCount={activeFilterCount}
            />

            <div>
              {activeFilterCount > 0 && (
                <div className="results-toolbar">
                  <div className="active-filters">
                    {filters.city !== 'All' && (
                      <span className="active-tag">
                        City: {filters.city}
                        <button
                          type="button"
                          onClick={() => setFilters((prev) => ({ ...prev, city: 'All' }))}
                          aria-label="Clear city"
                        >
                          <X size={13} />
                        </button>
                      </span>
                    )}
                    {filters.location !== 'All' && (
                      <span className="active-tag">
                        Location: {filters.location}
                        <button
                          type="button"
                          onClick={() => setFilters((prev) => ({ ...prev, location: 'All' }))}
                          aria-label="Clear location"
                        >
                          <X size={13} />
                        </button>
                      </span>
                    )}
                    {filters.bhk.map((b) => (
                      <span key={b} className="active-tag">
                        {b}
                        <button
                          type="button"
                          onClick={() => toggleHeroBhk(b)}
                          aria-label={`Remove ${b}`}
                        >
                          <X size={13} />
                        </button>
                      </span>
                    ))}
                    {filters.amenities.map((a) => (
                      <span key={a} className="active-tag">
                        {a}
                        <button
                          type="button"
                          onClick={() =>
                            setFilters((prev) => ({
                              ...prev,
                              amenities: prev.amenities.filter((item) => item !== a),
                            }))
                          }
                          aria-label={`Remove ${a}`}
                        >
                          <X size={13} />
                        </button>
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {loadingProps ? (
                <div style={{ padding: 48, textAlign: 'center', color: 'var(--ink-muted)' }}>
                  Loading residences...
                </div>
              ) : filteredProperties.length === 0 ? (
                <div
                  style={{
                    background: 'var(--surface)',
                    border: '1px solid var(--border)',
                    borderRadius: 16,
                    padding: '48px 24px',
                    textAlign: 'center',
                  }}
                >
                  <h3 style={{ margin: '0 0 8px', fontSize: 26 }}>No flats match these filters</h3>
                  <p style={{ margin: '0 auto 18px', maxWidth: 420, color: 'var(--ink-muted)' }}>
                    Try removing one of your selected amenities or widening your location and
                    budget filters.
                  </p>
                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={() => setFilters(INITIAL_FILTERS)}
                  >
                    <RotateCcw size={15} />
                    Reset All Filters
                  </button>
                </div>
              ) : (
                <div className="property-grid">
                  {filteredProperties.map((property) => (
                    <PropertyCard
                      key={property.id}
                      property={property}
                      isWishlisted={wishlistIds.includes(property.id)}
                      onToggleWishlist={handleToggleWishlist}
                      onViewDetails={(prop) => setSelectedProperty(prop)}
                      onRequestVisit={handleOpenVisit}
                      isOwner={isOwner}
                    />
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {user?.role === 'owner' && (
        <OwnerPortal
          user={user}
          properties={allProperties}
          visits={visits}
          allAmenities={meta.amenities}
          onAddProperty={handleAddProperty}
          onUpdateProperty={handleUpdateProperty}
          onDeleteProperty={handleDeleteProperty}
          onUpdateVisitStatus={handleUpdateVisitStatus}
        />
      )}

      <section className="trust-band">
        <div className="container trust-grid">
          <div className="trust-item">
            <h3>Smart Filtering</h3>
            <p>
              Narrow down 1 BHK, 2 BHK, and 3 BHK homes instantly by neighborhood, budget,
              furnishing, and lifestyle amenities.
            </p>
          </div>
          <div className="trust-item">
            <h3>Wishlist &amp; Decide Best</h3>
            <p>
              Shortlist your favorite flats and compare ₹/sq.ft., floor plans, and amenities
              side-by-side before booking a tour.
            </p>
          </div>
          <div className="trust-item">
            <h3>Zero-Brokerage Direct Tours</h3>
            <p>
              Sign in once to schedule in-person or live video walkthroughs directly with our
              property team — no middlemen.
            </p>
          </div>
        </div>
      </section>

      <footer className="footer">
        <div
          className="container"
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: 16,
            flexWrap: 'wrap',
          }}
        >
          <div>
            <strong style={{ color: '#fff' }}>Haven Estates</strong> &bull; Direct Residential
            Developments
          </div>
          <div>
            Demo Customer: <code>priya@example.com</code> / <code>customer123</code> &bull;
            Developer: <code>owner@havenestates.in</code> / <code>owner123</code>
          </div>
        </div>
      </footer>

      <PropertyDetailModal
        property={selectedProperty}
        isWishlisted={selectedProperty ? wishlistIds.includes(selectedProperty.id) : false}
        isOwner={isOwner}
        onToggleWishlist={handleToggleWishlist}
        onRequestVisit={handleOpenVisit}
        onClose={() => setSelectedProperty(null)}
      />

      <VisitModal
        property={visitProperty}
        user={user}
        onOpenAuth={(mode, prop) => {
          setPendingVisitProperty(prop);
          setVisitProperty(null);
          setAuthModal({ open: true, mode });
        }}
        onSubmitVisit={handleSubmitVisit}
        onClose={() => setVisitProperty(null)}
      />

      <WishlistCompareModal
        isOpen={wishlistOpen}
        wishlistedProperties={wishlistedProperties}
        isOwner={isOwner}
        onToggleWishlist={handleToggleWishlist}
        onRequestVisit={handleOpenVisit}
        onViewDetails={(prop) => setSelectedProperty(prop)}
        onClose={() => setWishlistOpen(false)}
      />

      <CustomerVisitsModal
        isOpen={visitsOpen}
        visits={visits}
        user={user}
        onUpdateStatus={handleUpdateVisitStatus}
        onClose={() => setVisitsOpen(false)}
      />

      <AuthModal
        isOpen={authModal.open}
        initialMode={authModal.mode}
        onAuth={handleAuth}
        onClose={() => {
          setPendingVisitProperty(null);
          setAuthModal({ open: false, mode: 'login' });
        }}
      />

      {toast && (
        <div className="toast" role="status">
          <CheckCircle2 size={17} color="var(--warm)" />
          <span>{toast}</span>
        </div>
      )}
    </div>
  );
}
