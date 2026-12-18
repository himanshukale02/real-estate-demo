import React from 'react';
import { Award, Calendar, Check, Heart, Minus, Trash2, X } from 'lucide-react';
import { formatPriceINR, formatPricePerSqFt } from '../utils/format.js';

export default function WishlistCompareModal({
  isOpen,
  wishlistedProperties,
  isOwner = false,
  onToggleWishlist,
  onRequestVisit,
  onViewDetails,
  onClose,
}) {
  if (!isOpen) return null;

  const minRateId =
    wishlistedProperties.length > 1
      ? wishlistedProperties.reduce((best, cur) =>
          cur.price / cur.areaSqFt < best.price / best.areaSqFt ? cur : best
        ).id
      : null;

  const maxAreaId =
    wishlistedProperties.length > 1
      ? wishlistedProperties.reduce((best, cur) =>
          cur.areaSqFt > best.areaSqFt ? cur : best
        ).id
      : null;

  const maxAmenitiesId =
    wishlistedProperties.length > 1
      ? wishlistedProperties.reduce((best, cur) =>
          (cur.amenities?.length || 0) > (best.amenities?.length || 0) ? cur : best
        ).id
      : null;

  const allAmenities = Array.from(
    new Set(wishlistedProperties.flatMap((p) => p.amenities || []))
  ).sort();

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card wide" onClick={(e) => e.stopPropagation()}>
        <div className="modal-head">
          <div>
            <h3>Wishlist &amp; Side-by-Side Comparison</h3>
            <div style={{ fontSize: 13.5, color: 'var(--ink-muted)' }}>
              Compare your shortlisted flats across price, area, and amenities to decide best.
            </div>
          </div>
          <button type="button" className="icon-close" onClick={onClose} aria-label="Close">
            <X size={18} />
          </button>
        </div>

        <div className="modal-body">
          {wishlistedProperties.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '36px 16px' }}>
              <Heart size={40} color="var(--warm)" style={{ margin: '0 auto 12px' }} />
              <h4 style={{ margin: '0 0 8px', fontSize: 22 }}>Your Wishlist is Empty</h4>
              <p style={{ margin: '0 auto 18px', maxWidth: 420, color: 'var(--ink-muted)' }}>
                Click the heart icon on any flat card to save it here and compare price per sq.ft.,
                configuration, and amenities side-by-side.
              </p>
              <button type="button" className="btn btn-primary" onClick={onClose}>
                Browse Flats
              </button>
            </div>
          ) : (
            <>
              {wishlistedProperties.length === 1 && (
                <div className="alert-banner" style={{ background: 'var(--warm-soft)', color: 'var(--warm)' }}>
                  <Award size={17} />
                  <span>
                    Add at least one more flat to your wishlist to unlock side-by-side highlights!
                  </span>
                </div>
              )}

              <div className="compare-scroll">
                <table className="compare-table">
                  <thead>
                    <tr>
                      <th>Residence</th>
                      {wishlistedProperties.map((prop) => (
                        <td key={prop.id} style={{ minWidth: 220 }}>
                          <img
                            src={prop.image}
                            alt={prop.title}
                            style={{
                              width: '100%',
                              height: 120,
                              objectFit: 'cover',
                              borderRadius: 10,
                              marginBottom: 10,
                            }}
                          />
                          <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 4 }}>
                            {prop.title}
                          </div>
                          <div style={{ fontSize: 12.5, color: 'var(--ink-muted)', marginBottom: 10 }}>
                            {prop.location}, {prop.city}
                          </div>
                          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                            {!isOwner && (
                              <button
                                type="button"
                                className="btn btn-primary btn-sm"
                                onClick={() => {
                                  onClose();
                                  onRequestVisit(prop);
                                }}
                              >
                                <Calendar size={13} />
                                Visit
                              </button>
                            )}
                            <button
                              type="button"
                              className="btn btn-secondary btn-sm"
                              onClick={() => {
                                onClose();
                                onViewDetails(prop);
                              }}
                            >
                              Details
                            </button>
                            <button
                              type="button"
                              className="btn btn-danger-soft btn-sm"
                              onClick={() => onToggleWishlist(prop.id)}
                              title="Remove from wishlist"
                            >
                              <Trash2 size={13} />
                            </button>
                          </div>
                        </td>
                      ))}
                    </tr>
                  </thead>

                  <tbody>
                    <tr>
                      <th>Price</th>
                      {wishlistedProperties.map((prop) => (
                        <td key={prop.id}>
                          <strong style={{ fontSize: 17 }}>{formatPriceINR(prop.price)}</strong>
                        </td>
                      ))}
                    </tr>

                    <tr>
                      <th>Rate per sq.ft.</th>
                      {wishlistedProperties.map((prop) => (
                        <td key={prop.id}>
                          <div>{formatPricePerSqFt(prop.price, prop.areaSqFt)}</div>
                          {prop.id === minRateId && (
                            <span className="winner-pill">Best Value / sq.ft.</span>
                          )}
                        </td>
                      ))}
                    </tr>

                    <tr>
                      <th>Configuration</th>
                      {wishlistedProperties.map((prop) => (
                        <td key={prop.id}>{prop.bhk}</td>
                      ))}
                    </tr>

                    <tr>
                      <th>Area</th>
                      {wishlistedProperties.map((prop) => (
                        <td key={prop.id}>
                          <div>{prop.areaSqFt} sq.ft.</div>
                          {prop.id === maxAreaId && (
                            <span className="winner-pill">Most Spacious</span>
                          )}
                        </td>
                      ))}
                    </tr>

                    <tr>
                      <th>Furnishing</th>
                      {wishlistedProperties.map((prop) => (
                        <td key={prop.id}>{prop.furnishing}</td>
                      ))}
                    </tr>

                    <tr>
                      <th>Floor &amp; Facing</th>
                      {wishlistedProperties.map((prop) => (
                        <td key={prop.id}>
                          {prop.floor} &bull; {prop.facing}
                        </td>
                      ))}
                    </tr>

                    <tr>
                      <th>Possession</th>
                      {wishlistedProperties.map((prop) => (
                        <td key={prop.id}>{prop.possession}</td>
                      ))}
                    </tr>

                    <tr>
                      <th>Amenities Count</th>
                      {wishlistedProperties.map((prop) => (
                        <td key={prop.id}>
                          <div>{(prop.amenities || []).length} amenities</div>
                          {prop.id === maxAmenitiesId && (
                            <span className="winner-pill">Most Amenities</span>
                          )}
                        </td>
                      ))}
                    </tr>

                    {allAmenities.map((amenity) => (
                      <tr key={amenity}>
                        <th>{amenity}</th>
                        {wishlistedProperties.map((prop) => {
                          const has = (prop.amenities || []).includes(amenity);
                          return (
                            <td key={prop.id}>
                              {has ? (
                                <span
                                  style={{
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    gap: 5,
                                    color: 'var(--success)',
                                    fontWeight: 600,
                                  }}
                                >
                                  <Check size={15} /> Included
                                </span>
                              ) : (
                                <span style={{ color: 'var(--ink-subtle)' }}>
                                  <Minus size={14} />
                                </span>
                              )}
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
