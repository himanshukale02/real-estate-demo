import React from 'react';
import {
  Building2,
  CalendarCheck,
  Heart,
  LogIn,
  LogOut,
  PlusCircle,
  User,
} from 'lucide-react';

export default function Navbar({
  user,
  wishlistCount,
  visitsCount,
  onOpenWishlist,
  onOpenVisits,
  onOpenAuth,
  onLogout,
  onJumpOwner,
}) {
  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <a href="#top" className="brand">
          <div className="brand-mark">H</div>
          <div>
            <div className="brand-title">Haven Estates</div>
            <div className="brand-sub">Curated Urban Residences</div>
          </div>
        </a>

        <nav className="nav-links" aria-label="Primary">
          <a href="#listings" className="nav-link">
            <Building2 size={16} />
            Explore Flats
          </a>

          <button type="button" className="nav-link" onClick={onOpenWishlist}>
            <Heart size={16} />
            Wishlist &amp; Compare
            {wishlistCount > 0 && <span className="badge-count">{wishlistCount}</span>}
          </button>

          {user && (
            <button type="button" className="nav-link" onClick={onOpenVisits}>
              <CalendarCheck size={16} />
              {user.role === 'owner' ? 'Visit Requests' : 'My Visits'}
              {visitsCount > 0 && <span className="badge-count">{visitsCount}</span>}
            </button>
          )}

          {user?.role === 'owner' && (
            <button type="button" className="nav-link" onClick={onJumpOwner}>
              <PlusCircle size={16} />
              Owner Console
            </button>
          )}
        </nav>

        <div className="nav-actions">
          {user ? (
            <>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  padding: '6px 12px',
                  borderRadius: 999,
                  background: 'var(--surface-alt)',
                  fontSize: 13,
                }}
              >
                <User size={15} />
                <span style={{ fontWeight: 600 }}>{user.name.split(' ')[0]}</span>
                <span
                  style={{
                    fontSize: 11,
                    fontWeight: 700,
                    textTransform: 'uppercase',
                    letterSpacing: '0.06em',
                    padding: '2px 7px',
                    borderRadius: 999,
                    background: user.role === 'owner' ? 'var(--warm-soft)' : 'var(--accent-soft)',
                    color: user.role === 'owner' ? 'var(--warm)' : 'var(--accent)',
                  }}
                >
                  {user.role === 'owner' ? 'Business Owner' : 'Customer'}
                </span>
              </div>
              <button type="button" className="btn btn-secondary btn-sm" onClick={onLogout}>
                <LogOut size={15} />
                Sign Out
              </button>
            </>
          ) : (
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() => onOpenAuth('login')}
            >
              <LogIn size={15} />
              Sign In / Register
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
