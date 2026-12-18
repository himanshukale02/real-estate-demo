import React, { useMemo, useState } from 'react';
import {
  Building2,
  Calendar,
  CalendarCheck,
  CheckCircle2,
  PlusCircle,
  Star,
  Trash2,
} from 'lucide-react';
import { IMAGE_PRESETS, formatPriceINR } from '../utils/format.js';

function VisitRequestCard({ visit, onUpdateVisitStatus }) {
  return (
    <div
      style={{
        background: 'var(--surface)',
        border: '1px solid var(--border)',
        borderRadius: 14,
        padding: 16,
        display: 'flex',
        justifyContent: 'space-between',
        gap: 16,
        flexWrap: 'wrap',
      }}
    >
      <div>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 6 }}>
          <span className={`status-pill status-${visit.status}`}>{visit.status}</span>
          <span style={{ fontSize: 12.5, color: 'var(--ink-muted)' }}>{visit.visitType}</span>
        </div>
        <div style={{ fontWeight: 700 }}>{visit.property?.title || 'Flat Listing'}</div>
        <div style={{ fontSize: 13, color: 'var(--ink-muted)', marginTop: 3 }}>
          <strong>Customer:</strong> {visit.customerName} &bull; {visit.customerEmail} &bull;{' '}
          {visit.customerPhone}
        </div>
        <div style={{ fontSize: 13, marginTop: 4 }}>
          <strong>Scheduled:</strong> {visit.preferredDate} ({visit.timeSlot})
        </div>
        {visit.notes && (
          <div style={{ fontSize: 12.5, color: 'var(--ink-muted)', marginTop: 4 }}>
            Note: {visit.notes}
          </div>
        )}
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
        {visit.status !== 'Confirmed' && (
          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={() => onUpdateVisitStatus(visit.id, 'Confirmed')}
          >
            Confirm Tour
          </button>
        )}
        {visit.status !== 'Completed' && (
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => onUpdateVisitStatus(visit.id, 'Completed')}
          >
            Complete
          </button>
        )}
        {visit.status !== 'Cancelled' && (
          <button
            type="button"
            className="btn btn-danger-soft btn-sm"
            onClick={() => onUpdateVisitStatus(visit.id, 'Cancelled')}
          >
            Cancel
          </button>
        )}
      </div>
    </div>
  );
}

const EMPTY_FORM = {
  title: '',
  location: '',
  city: 'Mumbai',
  address: '',
  bhk: '2 BHK',
  price: '14500000',
  areaSqFt: '1080',
  floor: '8th of 18',
  facing: 'East',
  furnishing: 'Semi-Furnished',
  possession: 'Ready to Move',
  featured: true,
  image: IMAGE_PRESETS[0].url,
  amenities: ['Covered Parking', '24/7 Security', 'High-Speed Elevator', 'Power Backup'],
  description: '',
};

export default function OwnerPortal({
  user,
  properties,
  visits,
  allAmenities,
  onAddProperty,
  onUpdateProperty,
  onDeleteProperty,
  onUpdateVisitStatus,
}) {
  const [activeTab, setActiveTab] = useState('add');
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState({ type: '', text: '' });

  const toggleAmenity = (amenity) => {
    setForm((prev) => ({
      ...prev,
      amenities: prev.amenities.includes(amenity)
        ? prev.amenities.filter((a) => a !== amenity)
        : [...prev.amenities, amenity],
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFeedback({ type: '', text: '' });
    setSaving(true);
    try {
      await onAddProperty({
        ...form,
        price: Number(form.price),
        areaSqFt: Number(form.areaSqFt),
      });
      setForm(EMPTY_FORM);
      setFeedback({
        type: 'success',
        text: 'Flat published! Customers can now filter, wishlist, and request visits for it.',
      });
    } catch (err) {
      setFeedback({ type: 'error', text: err.message || 'Could not publish flat.' });
    } finally {
      setSaving(false);
    }
  };

  const upcomingVisits = useMemo(() => {
    const today = new Date().toLocaleDateString('en-CA');
    return visits
      .filter(
        (v) =>
          (v.status === 'Confirmed' || v.status === 'Pending') &&
          (v.preferredDate || '') >= today
      )
      .sort((a, b) => {
        const dateCmp = (a.preferredDate || '').localeCompare(b.preferredDate || '');
        if (dateCmp !== 0) return dateCmp;
        return (a.timeSlot || '').localeCompare(b.timeSlot || '');
      });
  }, [visits]);

  const confirmedUpcomingCount = useMemo(
    () => upcomingVisits.filter((v) => v.status === 'Confirmed').length,
    [upcomingVisits]
  );
  const pendingUpcomingCount = upcomingVisits.length - confirmedUpcomingCount;

  if (user?.role !== 'owner') return null;

  return (
    <section id="owner-portal" className="broker-section">
      <div className="container">
        <div className="section-header">
          <div>
            <div className="eyebrow" style={{ marginBottom: 10 }}>
              <Building2 size={14} />
              Business Owner Console
            </div>
            <h2>Add Flats &amp; Manage Your Property Inventory</h2>
            <p className="section-subtitle">
              Built for your real estate business — publish new flats for sale, update availability,
              and confirm incoming customer tour requests directly.
            </p>
          </div>
        </div>

        <div
          style={{
            background: 'var(--bg)',
            border: '1px solid var(--border)',
            borderRadius: 18,
            padding: 22,
            marginBottom: 26,
          }}
        >
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: 12,
              flexWrap: 'wrap',
              marginBottom: 14,
            }}
          >
            <div>
              <h3
                style={{
                  margin: 0,
                  fontSize: 20,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                }}
              >
                <Calendar size={18} color="var(--accent)" />
                Upcoming Visits ({upcomingVisits.length})
              </h3>
              <div style={{ fontSize: 13, color: 'var(--ink-muted)', marginTop: 4 }}>
                {confirmedUpcomingCount} confirmed &bull; {pendingUpcomingCount} pending approval
              </div>
            </div>

            {visits.length > 0 && (
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => setActiveTab('visits')}
              >
                View All Visit Requests ({visits.length})
              </button>
            )}
          </div>

          {upcomingVisits.length === 0 ? (
            <p style={{ margin: 0, color: 'var(--ink-muted)', fontSize: 14 }}>
              No upcoming visits scheduled yet.
            </p>
          ) : (
            <div style={{ display: 'grid', gap: 12 }}>
              {upcomingVisits.map((visit) => (
                <VisitRequestCard
                  key={visit.id}
                  visit={visit}
                  onUpdateVisitStatus={onUpdateVisitStatus}
                />
              ))}
            </div>
          )}
        </div>

        <div>
            <div className="tabs">
              <button
                type="button"
                className={`tab-btn ${activeTab === 'add' ? 'active' : ''}`}
                onClick={() => setActiveTab('add')}
              >
                <PlusCircle size={15} style={{ verticalAlign: 'middle', marginRight: 6 }} />
                Add Flat for Sale
              </button>
              <button
                type="button"
                className={`tab-btn ${activeTab === 'listings' ? 'active' : ''}`}
                onClick={() => setActiveTab('listings')}
              >
                Manage Inventory ({properties.length})
              </button>
              <button
                type="button"
                className={`tab-btn ${activeTab === 'visits' ? 'active' : ''}`}
                onClick={() => setActiveTab('visits')}
              >
                <CalendarCheck size={15} style={{ verticalAlign: 'middle', marginRight: 6 }} />
                Customer Visit Requests ({visits.length})
              </button>
            </div>

            {activeTab === 'add' && (
              <div
                style={{
                  background: 'var(--bg)',
                  border: '1px solid var(--border)',
                  borderRadius: 18,
                  padding: 26,
                }}
              >
                {feedback.text && (
                  <div
                    className={`alert-banner ${
                      feedback.type === 'error' ? 'alert-error' : 'alert-success'
                    }`}
                  >
                    <CheckCircle2 size={17} />
                    <span>{feedback.text}</span>
                  </div>
                )}

                <form onSubmit={handleSubmit}>
                  <div className="form-grid">
                    <div className="form-field full-span">
                      <label htmlFor="prop-title">Flat Title</label>
                      <input
                        id="prop-title"
                        type="text"
                        className="field-input"
                        placeholder="E.g., Laurel Courtyard — Corner 2 BHK with Balcony"
                        value={form.title}
                        onChange={(e) => setForm({ ...form, title: e.target.value })}
                        required
                      />
                    </div>

                    <div className="form-field">
                      <label htmlFor="prop-location">Neighborhood / Location</label>
                      <input
                        id="prop-location"
                        type="text"
                        className="field-input"
                        placeholder="E.g., Bandra West, Powai, Indiranagar"
                        value={form.location}
                        onChange={(e) => setForm({ ...form, location: e.target.value })}
                        required
                      />
                    </div>

                    <div className="form-field">
                      <label htmlFor="prop-city">City</label>
                      <input
                        id="prop-city"
                        type="text"
                        className="field-input"
                        placeholder="Mumbai"
                        value={form.city}
                        onChange={(e) => setForm({ ...form, city: e.target.value })}
                        required
                      />
                    </div>

                    <div className="form-field full-span">
                      <label htmlFor="prop-address">Full Street Address</label>
                      <input
                        id="prop-address"
                        type="text"
                        className="field-input"
                        placeholder="Street, Landmark, Area"
                        value={form.address}
                        onChange={(e) => setForm({ ...form, address: e.target.value })}
                      />
                    </div>

                    <div className="form-field">
                      <label htmlFor="prop-bhk">Configuration (BHK)</label>
                      <select
                        id="prop-bhk"
                        className="field-select"
                        value={form.bhk}
                        onChange={(e) => setForm({ ...form, bhk: e.target.value })}
                      >
                        <option value="1 BHK">1 BHK</option>
                        <option value="2 BHK">2 BHK</option>
                        <option value="3 BHK">3 BHK</option>
                        <option value="Studio">Studio</option>
                        <option value="Penthouse">Penthouse</option>
                      </select>
                    </div>

                    <div className="form-field">
                      <label htmlFor="prop-price">
                        Selling Price (INR) —{' '}
                        <strong style={{ color: 'var(--accent)' }}>
                          {formatPriceINR(form.price)}
                        </strong>
                      </label>
                      <input
                        id="prop-price"
                        type="number"
                        min="500000"
                        step="50000"
                        className="field-input"
                        value={form.price}
                        onChange={(e) => setForm({ ...form, price: e.target.value })}
                        required
                      />
                    </div>

                    <div className="form-field">
                      <label htmlFor="prop-area">Area (sq.ft.)</label>
                      <input
                        id="prop-area"
                        type="number"
                        min="200"
                        className="field-input"
                        value={form.areaSqFt}
                        onChange={(e) => setForm({ ...form, areaSqFt: e.target.value })}
                        required
                      />
                    </div>

                    <div className="form-field">
                      <label htmlFor="prop-furnishing">Furnishing</label>
                      <select
                        id="prop-furnishing"
                        className="field-select"
                        value={form.furnishing}
                        onChange={(e) => setForm({ ...form, furnishing: e.target.value })}
                      >
                        <option value="Fully Furnished">Fully Furnished</option>
                        <option value="Semi-Furnished">Semi-Furnished</option>
                        <option value="Unfurnished">Unfurnished</option>
                      </select>
                    </div>

                    <div className="form-field">
                      <label htmlFor="prop-floor">Floor</label>
                      <input
                        id="prop-floor"
                        type="text"
                        className="field-input"
                        value={form.floor}
                        onChange={(e) => setForm({ ...form, floor: e.target.value })}
                      />
                    </div>

                    <div className="form-field">
                      <label htmlFor="prop-facing">Facing</label>
                      <input
                        id="prop-facing"
                        type="text"
                        className="field-input"
                        value={form.facing}
                        onChange={(e) => setForm({ ...form, facing: e.target.value })}
                      />
                    </div>

                    <div className="form-field">
                      <label htmlFor="prop-possession">Possession</label>
                      <input
                        id="prop-possession"
                        type="text"
                        className="field-input"
                        value={form.possession}
                        onChange={(e) => setForm({ ...form, possession: e.target.value })}
                      />
                    </div>

                    <div className="form-field">
                      <label htmlFor="prop-image-preset">Property Photo Preset</label>
                      <select
                        id="prop-image-preset"
                        className="field-select"
                        value={form.image}
                        onChange={(e) => setForm({ ...form, image: e.target.value })}
                      >
                        {IMAGE_PRESETS.map((preset) => (
                          <option key={preset.url} value={preset.url}>
                            {preset.label}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="form-field full-span">
                      <label>Amenities Included</label>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                        {allAmenities.map((amenity) => {
                          const selected = form.amenities.includes(amenity);
                          return (
                            <button
                              key={amenity}
                              type="button"
                              className={`chip ${selected ? 'active' : ''}`}
                              onClick={() => toggleAmenity(amenity)}
                            >
                              {amenity}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div className="form-field full-span">
                      <label htmlFor="prop-desc">Description</label>
                      <textarea
                        id="prop-desc"
                        rows={3}
                        className="field-textarea"
                        placeholder="Highlight sunlight, balcony views, metro connectivity, and interior finishes..."
                        value={form.description}
                        onChange={(e) => setForm({ ...form, description: e.target.value })}
                      />
                    </div>

                    <div className="form-field full-span">
                      <label className="checkbox-row" style={{ width: 'fit-content' }}>
                        <input
                          type="checkbox"
                          checked={form.featured}
                          onChange={(e) => setForm({ ...form, featured: e.target.checked })}
                        />
                        <span>Feature this flat at the top of the landing page</span>
                      </label>
                    </div>
                  </div>

                  <div style={{ marginTop: 18 }}>
                    <button type="submit" className="btn btn-primary" disabled={saving}>
                      <PlusCircle size={16} />
                      {saving ? 'Publishing Flat...' : 'Publish Flat for Sale'}
                    </button>
                  </div>
                </form>
              </div>
            )}

            {activeTab === 'listings' && (
              <div style={{ display: 'grid', gap: 12 }}>
                {properties.map((prop) => (
                  <div
                    key={prop.id}
                    style={{
                      background: 'var(--bg)',
                      border: '1px solid var(--border)',
                      borderRadius: 14,
                      padding: 16,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: 16,
                      flexWrap: 'wrap',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                      <img
                        src={prop.image}
                        alt={prop.title}
                        style={{ width: 84, height: 64, objectFit: 'cover', borderRadius: 10 }}
                      />
                      <div>
                        <div style={{ fontWeight: 700, fontSize: 15.5 }}>{prop.title}</div>
                        <div style={{ fontSize: 13, color: 'var(--ink-muted)' }}>
                          {prop.location}, {prop.city} &bull; {prop.bhk} &bull; {prop.areaSqFt} sq.ft.
                          &bull; <strong>{formatPriceINR(prop.price)}</strong>
                        </div>
                      </div>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                      <button
                        type="button"
                        className={`btn btn-sm ${prop.featured ? 'btn-warm' : 'btn-secondary'}`}
                        onClick={() => onUpdateProperty(prop.id, { featured: !prop.featured })}
                      >
                        <Star size={14} />
                        {prop.featured ? 'Featured' : 'Feature'}
                      </button>

                      <select
                        className="field-select"
                        style={{ width: 'auto', padding: '6px 10px', fontSize: 13 }}
                        value={prop.status || 'Available'}
                        onChange={(e) => onUpdateProperty(prop.id, { status: e.target.value })}
                        aria-label={`Status for ${prop.title}`}
                      >
                        <option value="Available">Available</option>
                        <option value="Reserved">Reserved</option>
                        <option value="Sold">Sold</option>
                      </select>

                      <button
                        type="button"
                        className="btn btn-danger-soft btn-sm"
                        onClick={() => onDeleteProperty(prop.id)}
                        title="Delete listing"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {activeTab === 'visits' && (
              <div style={{ display: 'grid', gap: 12 }}>
                {visits.length === 0 ? (
                  <p style={{ color: 'var(--ink-muted)' }}>No visit requests yet.</p>
                ) : (
                  visits.map((visit) => (
                    <VisitRequestCard
                      key={visit.id}
                      visit={visit}
                      onUpdateVisitStatus={onUpdateVisitStatus}
                    />
                  ))
                )}
              </div>
            )}
        </div>
      </div>
    </section>
  );
}
