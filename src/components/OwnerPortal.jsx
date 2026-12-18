import React, { useMemo, useRef, useState } from 'react';
import {
  Building2,
  Calendar,
  CalendarCheck,
  CheckCircle2,
  History,
  ImagePlus,
  Link2,
  PlusCircle,
  Star,
  Trash2,
  X,
} from 'lucide-react';
import { IMAGE_PRESETS, formatPriceINR } from '../utils/format.js';

const MAX_UPLOAD_IMAGES = 5;

function compressImageFile(file) {
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith('image/')) {
      reject(new Error(`"${file.name}" is not a valid image file.`));
      return;
    }
    const reader = new FileReader();
    reader.onerror = () => reject(new Error(`Could not read "${file.name}".`));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error(`Could not decode "${file.name}".`));
      img.onload = () => {
        const maxDim = 1200;
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const width = Math.max(1, Math.round(img.width * scale));
        const height = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', 0.8));
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

function VisitRequestCard({ visit, onUpdateVisitStatus }) {
  const isActionable = visit.status === 'Pending' || visit.status === 'Confirmed';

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

      {isActionable && (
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
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => onUpdateVisitStatus(visit.id, 'Completed')}
          >
            Mark Complete
          </button>
          <button
            type="button"
            className="btn btn-danger-soft btn-sm"
            onClick={() => onUpdateVisitStatus(visit.id, 'Cancelled')}
          >
            Cancel
          </button>
        </div>
      )}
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
  images: [],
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
  const [imageUrlInput, setImageUrlInput] = useState('');
  const [uploadingImages, setUploadingImages] = useState(false);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState({ type: '', text: '' });
  const fileInputRef = useRef(null);

  const toggleAmenity = (amenity) => {
    setForm((prev) => ({
      ...prev,
      amenities: prev.amenities.includes(amenity)
        ? prev.amenities.filter((a) => a !== amenity)
        : [...prev.amenities, amenity],
    }));
  };

  const handleFileUpload = async (e) => {
    const selected = Array.from(e.target.files || []);
    if (selected.length === 0) return;

    const remaining = MAX_UPLOAD_IMAGES - form.images.length;
    if (remaining <= 0) {
      setFeedback({ type: 'error', text: `You can attach up to ${MAX_UPLOAD_IMAGES} photos per flat.` });
      e.target.value = '';
      return;
    }

    setFeedback({ type: '', text: '' });
    setUploadingImages(true);
    try {
      const processed = await Promise.all(selected.slice(0, remaining).map(compressImageFile));
      setForm((prev) => ({
        ...prev,
        images: [...prev.images, ...processed],
      }));
    } catch (err) {
      setFeedback({ type: 'error', text: err.message || 'Could not process selected image(s).' });
    } finally {
      setUploadingImages(false);
      e.target.value = '';
    }
  };

  const handleAddImageUrl = () => {
    const trimmed = imageUrlInput.trim();
    if (!trimmed) return;
    if (form.images.length >= MAX_UPLOAD_IMAGES) {
      setFeedback({ type: 'error', text: `You can attach up to ${MAX_UPLOAD_IMAGES} photos per flat.` });
      return;
    }
    setForm((prev) => ({
      ...prev,
      images: [...prev.images, trimmed],
    }));
    setImageUrlInput('');
  };

  const handleRemoveImage = (indexToRemove) => {
    setForm((prev) => ({
      ...prev,
      images: prev.images.filter((_, idx) => idx !== indexToRemove),
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFeedback({ type: '', text: '' });
    setSaving(true);
    try {
      const finalImages = form.images.length > 0 ? form.images : [form.image];
      await onAddProperty({
        ...form,
        image: finalImages[0],
        images: finalImages,
        price: Number(form.price),
        areaSqFt: Number(form.areaSqFt),
      });
      setForm(EMPTY_FORM);
      setImageUrlInput('');
      if (fileInputRef.current) fileInputRef.current.value = '';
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

  const activeVisits = useMemo(
    () => visits.filter((v) => v.status === 'Confirmed' || v.status === 'Pending'),
    [visits]
  );

  const pastVisits = useMemo(
    () =>
      visits
        .filter((v) => v.status === 'Completed' || v.status === 'Cancelled')
        .sort((a, b) => (b.preferredDate || '').localeCompare(a.preferredDate || '')),
    [visits]
  );

  const upcomingVisits = useMemo(() => {
    const today = new Date().toLocaleDateString('en-CA');
    return activeVisits
      .filter((v) => (v.preferredDate || '') >= today)
      .sort((a, b) => {
        const dateCmp = (a.preferredDate || '').localeCompare(b.preferredDate || '');
        if (dateCmp !== 0) return dateCmp;
        return (a.timeSlot || '').localeCompare(b.timeSlot || '');
      });
  }, [activeVisits]);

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
              Developer Console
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

            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              {activeVisits.length > 0 && (
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => setActiveTab('visits')}
                >
                  Active Requests ({activeVisits.length})
                </button>
              )}
              {pastVisits.length > 0 && (
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => setActiveTab('past-visits')}
                >
                  Past Visits ({pastVisits.length})
                </button>
              )}
            </div>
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
                Active Visit Requests ({activeVisits.length})
              </button>
              <button
                type="button"
                className={`tab-btn ${activeTab === 'past-visits' ? 'active' : ''}`}
                onClick={() => setActiveTab('past-visits')}
              >
                <History size={15} style={{ verticalAlign: 'middle', marginRight: 6 }} />
                Past Visits ({pastVisits.length})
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
                      <label htmlFor="prop-image-preset">Fallback Demo Photo</label>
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
                      <label htmlFor="prop-image-upload">
                        Property Photos (Upload up to {MAX_UPLOAD_IMAGES} images or add by URL)
                      </label>
                      <div
                        style={{
                          display: 'flex',
                          gap: 10,
                          flexWrap: 'wrap',
                          alignItems: 'center',
                          marginBottom: 10,
                        }}
                      >
                        <input
                          ref={fileInputRef}
                          id="prop-image-upload"
                          type="file"
                          accept="image/*"
                          multiple
                          onChange={handleFileUpload}
                          style={{ display: 'none' }}
                        />
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          disabled={uploadingImages || form.images.length >= MAX_UPLOAD_IMAGES}
                          onClick={() => fileInputRef.current?.click()}
                        >
                          <ImagePlus size={15} />
                          {uploadingImages ? 'Processing Photos...' : 'Upload Property Images'}
                        </button>

                        <div style={{ display: 'flex', gap: 6, flex: 1, minWidth: 220 }}>
                          <input
                            type="url"
                            className="field-input"
                            placeholder="Or paste an image URL (https://...)"
                            value={imageUrlInput}
                            onChange={(e) => setImageUrlInput(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') {
                                e.preventDefault();
                                handleAddImageUrl();
                              }
                            }}
                          />
                          <button
                            type="button"
                            className="btn btn-secondary btn-sm"
                            onClick={handleAddImageUrl}
                            disabled={!imageUrlInput.trim() || form.images.length >= MAX_UPLOAD_IMAGES}
                          >
                            <Link2 size={14} />
                            Add URL
                          </button>
                        </div>
                      </div>

                      {form.images.length > 0 ? (
                        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                          {form.images.map((imgSrc, idx) => (
                            <div
                              key={`${imgSrc.slice(0, 24)}-${idx}`}
                              style={{
                                position: 'relative',
                                width: 112,
                                height: 82,
                                borderRadius: 10,
                                overflow: 'hidden',
                                border: '1px solid var(--border)',
                                background: 'var(--surface)',
                              }}
                            >
                              <img
                                src={imgSrc}
                                alt={`Uploaded preview ${idx + 1}`}
                                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                              />
                              {idx === 0 && (
                                <span
                                  style={{
                                    position: 'absolute',
                                    left: 6,
                                    bottom: 6,
                                    fontSize: 10,
                                    fontWeight: 700,
                                    padding: '2px 6px',
                                    borderRadius: 999,
                                    background: 'rgba(17, 24, 39, 0.78)',
                                    color: '#fff',
                                  }}
                                >
                                  Cover
                                </span>
                              )}
                              <button
                                type="button"
                                onClick={() => handleRemoveImage(idx)}
                                aria-label={`Remove photo ${idx + 1}`}
                                style={{
                                  position: 'absolute',
                                  top: 5,
                                  right: 5,
                                  width: 22,
                                  height: 22,
                                  borderRadius: '50%',
                                  border: 'none',
                                  background: 'rgba(17, 24, 39, 0.75)',
                                  color: '#fff',
                                  display: 'grid',
                                  placeItems: 'center',
                                  cursor: 'pointer',
                                }}
                              >
                                <X size={13} />
                              </button>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div style={{ fontSize: 12.5, color: 'var(--ink-muted)' }}>
                          No custom photos added yet — the fallback demo photo above will be used
                          unless you upload or add image URLs.
                        </div>
                      )}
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
                {activeVisits.length === 0 ? (
                  <p style={{ color: 'var(--ink-muted)' }}>
                    No active visit requests. Completed and cancelled tours are in Past Visits.
                  </p>
                ) : (
                  activeVisits.map((visit) => (
                    <VisitRequestCard
                      key={visit.id}
                      visit={visit}
                      onUpdateVisitStatus={onUpdateVisitStatus}
                    />
                  ))
                )}
              </div>
            )}

            {activeTab === 'past-visits' && (
              <div style={{ display: 'grid', gap: 12 }}>
                {pastVisits.length === 0 ? (
                  <p style={{ color: 'var(--ink-muted)' }}>
                    No past visits yet. Completed or cancelled visits will appear here.
                  </p>
                ) : (
                  pastVisits.map((visit) => (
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
