import React from 'react';
import { Calendar, Eye, Heart, MapPin } from 'lucide-react';
import { formatPriceINR, formatPricePerSqFt } from '../utils/format.js';

export default function PropertyCard({
  property,
  isWishlisted,
  isOwner = false,
  onToggleWishlist,
  onViewDetails,
  onRequestVisit,
}) {
  const visibleAmenities = (property.amenities || []).slice(0, 3);
  const extraAmenities = Math.max(0, (property.amenities || []).length - 3);

  return (
    <article className="property-card">
      <div className="property-media">
        <img src={property.image} alt={property.title} loading="lazy" />

        <div className="property-badges">
          <span className="pill-badge bhk">{property.bhk}</span>
          {property.featured && <span className="pill-badge featured">Featured</span>}
          <span className="pill-badge">{property.status || 'Available'}</span>
        </div>

        <button
          type="button"
          className={`wishlist-fab ${isWishlisted ? 'saved' : ''}`}
          onClick={() => onToggleWishlist(property.id)}
          aria-label={isWishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
          title={isWishlisted ? 'Saved in Wishlist' : 'Add to Wishlist'}
        >
          <Heart size={18} fill={isWishlisted ? 'currentColor' : 'none'} />
        </button>
      </div>

      <div className="property-body">
        <div className="property-price-row">
          <div className="property-price">{formatPriceINR(property.price)}</div>
          <div className="property-sqft-rate">
            {formatPricePerSqFt(property.price, property.areaSqFt)}
          </div>
        </div>

        <h3 className="property-title">{property.title}</h3>

        <div className="property-loc">
          <MapPin size={14} color="var(--warm)" />
          <span>
            {property.location}, {property.city}
          </span>
        </div>

        <div className="property-specs">
          <div className="spec-item">
            <span>Area</span>
            <strong>{property.areaSqFt} sq.ft.</strong>
          </div>
          <div className="spec-item">
            <span>Furnishing</span>
            <strong>{property.furnishing.replace(' Furnished', '')}</strong>
          </div>
          <div className="spec-item">
            <span>Floor</span>
            <strong>{property.floor}</strong>
          </div>
        </div>

        <div className="property-amenities">
          {visibleAmenities.map((amenity) => (
            <span key={amenity} className="amenity-tag">
              {amenity}
            </span>
          ))}
          {extraAmenities > 0 && <span className="amenity-tag">+{extraAmenities} more</span>}
        </div>

        <div
          className="property-actions"
          style={isOwner ? { gridTemplateColumns: '1fr' } : undefined}
        >
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => onViewDetails(property)}
          >
            <Eye size={15} />
            View Details
          </button>
          {!isOwner && (
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() => onRequestVisit(property)}
            >
              <Calendar size={15} />
              Request Visit
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
