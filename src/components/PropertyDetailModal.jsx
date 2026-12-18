import React, { useEffect, useState } from 'react';
import { Calendar, CheckCircle2, Heart, MapPin, UserCheck, X } from 'lucide-react';
import { formatPriceINR, formatPricePerSqFt } from '../utils/format.js';

export default function PropertyDetailModal({
  property,
  isWishlisted,
  isOwner = false,
  onToggleWishlist,
  onRequestVisit,
  onClose,
}) {
  const [activeImageIndex, setActiveImageIndex] = useState(0);

  useEffect(() => {
    setActiveImageIndex(0);
  }, [property?.id]);

  if (!property) return null;

  const gallery =
    Array.isArray(property.images) && property.images.length > 0
      ? property.images
      : [property.image];
  const activeImage = gallery[activeImageIndex] || property.image;

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card wide" onClick={(e) => e.stopPropagation()}>
        <div className="modal-head">
          <div>
            <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--warm)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
              {property.bhk} &bull; {property.possession}
            </div>
            <h3>{property.title}</h3>
          </div>
          <button type="button" className="icon-close" onClick={onClose} aria-label="Close">
            <X size={18} />
          </button>
        </div>

        <div className="modal-body">
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'minmax(0, 1.15fr) minmax(0, 0.85fr)',
              gap: 24,
              alignItems: 'start',
            }}
          >
            <div>
              <div
                style={{
                  borderRadius: 14,
                  overflow: 'hidden',
                  border: '1px solid var(--border)',
                  aspectRatio: '16 / 10',
                  marginBottom: gallery.length > 1 ? 10 : 18,
                }}
              >
                <img
                  src={activeImage}
                  alt={property.title}
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                />
              </div>

              {gallery.length > 1 && (
                <div
                  style={{
                    display: 'flex',
                    gap: 8,
                    marginBottom: 18,
                    overflowX: 'auto',
                    paddingBottom: 2,
                  }}
                >
                  {gallery.map((imgUrl, idx) => (
                    <button
                      key={`${imgUrl.slice(0, 32)}-${idx}`}
                      type="button"
                      onClick={() => setActiveImageIndex(idx)}
                      style={{
                        padding: 0,
                        border:
                          idx === activeImageIndex
                            ? '2px solid var(--accent)'
                            : '1px solid var(--border)',
                        borderRadius: 8,
                        overflow: 'hidden',
                        width: 72,
                        height: 52,
                        flexShrink: 0,
                        cursor: 'pointer',
                        background: 'var(--bg)',
                      }}
                    >
                      <img
                        src={imgUrl}
                        alt={`${property.title} view ${idx + 1}`}
                        style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                      />
                    </button>
                  ))}
                </div>
              )}

              <h4 style={{ margin: '0 0 8px', fontSize: 16 }}>About This Residence</h4>
              <p style={{ margin: '0 0 20px', color: 'var(--ink-muted)', fontSize: 14.5 }}>
                {property.description}
              </p>

              <h4 style={{ margin: '0 0 10px', fontSize: 16 }}>Included Amenities</h4>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 8 }}>
                {(property.amenities || []).map((amenity) => (
                  <div
                    key={amenity}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 8,
                      fontSize: 13.5,
                      padding: '8px 10px',
                      background: 'var(--bg)',
                      borderRadius: 8,
                    }}
                  >
                    <CheckCircle2 size={15} color="var(--accent)" />
                    <span>{amenity}</span>
                  </div>
                ))}
              </div>
            </div>

            <div
              style={{
                background: 'var(--bg)',
                border: '1px solid var(--border)',
                borderRadius: 16,
                padding: 20,
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                <div className="property-price" style={{ fontSize: 34 }}>
                  {formatPriceINR(property.price)}
                </div>
                <span style={{ fontSize: 13, color: 'var(--ink-muted)' }}>
                  {formatPricePerSqFt(property.price, property.areaSqFt)}
                </span>
              </div>

              <div className="property-loc" style={{ marginTop: 6, marginBottom: 18 }}>
                <MapPin size={15} color="var(--warm)" />
                <span>{property.address}</span>
              </div>

              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: '1fr 1fr',
                  gap: 10,
                  marginBottom: 18,
                }}
              >
                {[
                  ['Configuration', property.bhk],
                  ['Area', `${property.areaSqFt} sq.ft.`],
                  ['Floor', property.floor],
                  ['Facing', property.facing],
                  ['Furnishing', property.furnishing],
                  ['Status', property.status || 'Available'],
                ].map(([label, val]) => (
                  <div
                    key={label}
                    style={{
                      background: 'var(--surface)',
                      padding: '10px 12px',
                      borderRadius: 10,
                      border: '1px solid var(--border)',
                    }}
                  >
                    <div style={{ fontSize: 11, color: 'var(--ink-subtle)' }}>{label}</div>
                    <div style={{ fontSize: 13.5, fontWeight: 600 }}>{val}</div>
                  </div>
                ))}
              </div>

              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 10,
                  padding: '12px 14px',
                  background: 'var(--surface)',
                  borderRadius: 10,
                  border: '1px solid var(--border)',
                  marginBottom: 18,
                }}
              >
                <UserCheck size={18} color="var(--accent)" />
                <div style={{ fontSize: 13 }}>
                  <div style={{ fontWeight: 700 }}>{property.ownerName || 'Haven Estates Direct'}</div>
                  <div style={{ color: 'var(--ink-muted)' }}>Direct Developer Sale &bull; Zero Brokerage</div>
                </div>
              </div>

              <div style={{ display: 'grid', gap: 10 }}>
                {!isOwner && (
                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={() => {
                      onClose();
                      onRequestVisit(property);
                    }}
                  >
                    <Calendar size={16} />
                    Request a Private Visit
                  </button>
                )}

                <button
                  type="button"
                  className={`btn ${isWishlisted ? 'btn-danger-soft' : 'btn-secondary'}`}
                  onClick={() => onToggleWishlist(property.id)}
                >
                  <Heart size={16} fill={isWishlisted ? 'currentColor' : 'none'} />
                  {isWishlisted ? 'Saved in Wishlist (Remove)' : 'Add to Wishlist to Compare'}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
