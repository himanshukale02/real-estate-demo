import React, { useEffect, useState } from 'react';
import { Calendar, CheckCircle2, Clock, LogIn, Video, X } from 'lucide-react';
import { formatPriceINR } from '../utils/format.js';

const TIME_SLOTS = [
  '10:00 AM - 11:00 AM',
  '11:00 AM - 12:00 PM',
  '02:00 PM - 03:00 PM',
  '04:00 PM - 05:00 PM',
  '05:30 PM - 06:30 PM',
];

function defaultTomorrow() {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  return d.toISOString().slice(0, 10);
}

export default function VisitModal({
  property,
  user,
  onOpenAuth,
  onSubmitVisit,
  onClose,
}) {
  const [preferredDate, setPreferredDate] = useState(defaultTomorrow());
  const [timeSlot, setTimeSlot] = useState(TIME_SLOTS[1]);
  const [visitType, setVisitType] = useState('In-Person Tour');
  const [customerPhone, setCustomerPhone] = useState(user?.phone || '');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    setSubmitted(false);
    setError('');
    setNotes('');
    setPreferredDate(defaultTomorrow());
    setCustomerPhone(user?.phone || '');
  }, [property?.id, user?.phone]);

  if (!property) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await onSubmitVisit({
        propertyId: property.id,
        preferredDate,
        timeSlot,
        visitType,
        customerPhone,
        notes,
      });
      setSubmitted(true);
    } catch (err) {
      setError(err.message || 'Could not schedule visit.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card narrow" onClick={(e) => e.stopPropagation()}>
        <div className="modal-head">
          <h3>Request a Flat Visit</h3>
          <button type="button" className="icon-close" onClick={onClose} aria-label="Close">
            <X size={18} />
          </button>
        </div>

        <div className="modal-body">
          <div
            style={{
              display: 'flex',
              gap: 12,
              alignItems: 'center',
              padding: 12,
              background: 'var(--bg)',
              borderRadius: 12,
              border: '1px solid var(--border)',
              marginBottom: 18,
            }}
          >
            <img
              src={property.image}
              alt={property.title}
              style={{ width: 68, height: 54, objectFit: 'cover', borderRadius: 8 }}
            />
            <div>
              <div style={{ fontWeight: 700, fontSize: 14 }}>{property.title}</div>
              <div style={{ fontSize: 12.5, color: 'var(--ink-muted)' }}>
                {property.location} &bull; {property.bhk} &bull; {formatPriceINR(property.price)}
              </div>
            </div>
          </div>

          {!user ? (
            <div style={{ textAlign: 'center', padding: '12px 6px' }}>
              <p style={{ color: 'var(--ink-muted)', marginTop: 0 }}>
                Please sign in to your customer account so our property team can confirm your
                visit slot and share gate access details.
              </p>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => onOpenAuth('login', property)}
              >
                <LogIn size={16} />
                Sign In to Continue Booking
              </button>
            </div>
          ) : user.role === 'owner' ? (
            <div style={{ textAlign: 'center', padding: '12px 6px' }}>
              <p style={{ color: 'var(--ink-muted)', marginTop: 0 }}>
                Site visit booking is only available for customer accounts. Manage incoming customer
                visits from the Developer Console.
              </p>
              <button type="button" className="btn btn-primary" onClick={onClose}>
                Close
              </button>
            </div>
          ) : submitted ? (
            <div style={{ textAlign: 'center', padding: '12px 4px' }}>
              <CheckCircle2 size={44} color="var(--success)" style={{ margin: '0 auto 10px' }} />
              <h4 style={{ margin: '0 0 6px', fontSize: 20 }}>Visit Request Sent</h4>
              <p style={{ margin: '0 0 18px', fontSize: 14, color: 'var(--ink-muted)' }}>
                Your {visitType.toLowerCase()} for <strong>{preferredDate}</strong> ({timeSlot}) has
                been received by <strong>{property.ownerName || 'our property team'}</strong>.
              </p>
              <button type="button" className="btn btn-primary" onClick={onClose}>
                Done
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit}>
              {error && <div className="alert-banner alert-error">{error}</div>}

              <div className="form-field" style={{ marginBottom: 14 }}>
                <label>Tour Format</label>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                  {[
                    ['In-Person Tour', Calendar],
                    ['Video Walkthrough', Video],
                  ].map(([type, Icon]) => (
                    <button
                      key={type}
                      type="button"
                      className={`chip ${visitType === type ? 'active' : ''}`}
                      style={{
                        padding: '10px 12px',
                        borderRadius: 10,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: 7,
                      }}
                      onClick={() => setVisitType(type)}
                    >
                      <Icon size={15} />
                      {type}
                    </button>
                  ))}
                </div>
              </div>

              <div className="form-grid" style={{ marginBottom: 14 }}>
                <div className="form-field">
                  <label htmlFor="visit-date">Preferred Date</label>
                  <input
                    id="visit-date"
                    type="date"
                    className="field-input"
                    min={new Date().toISOString().slice(0, 10)}
                    value={preferredDate}
                    onChange={(e) => setPreferredDate(e.target.value)}
                    required
                  />
                </div>

                <div className="form-field">
                  <label htmlFor="visit-phone">Contact Phone</label>
                  <input
                    id="visit-phone"
                    type="tel"
                    className="field-input"
                    placeholder="+91 98..."
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                  />
                </div>
              </div>

              <div className="form-field" style={{ marginBottom: 14 }}>
                <label>
                  <Clock size={12} style={{ verticalAlign: 'middle', marginRight: 4 }} />
                  Preferred Time Slot
                </label>
                <div className="pill-grid">
                  {TIME_SLOTS.map((slot) => (
                    <button
                      key={slot}
                      type="button"
                      className={`chip ${timeSlot === slot ? 'active' : ''}`}
                      onClick={() => setTimeSlot(slot)}
                    >
                      {slot}
                    </button>
                  ))}
                </div>
              </div>

              <div className="form-field" style={{ marginBottom: 18 }}>
                <label htmlFor="visit-notes">Questions or Preferences (Optional)</label>
                <textarea
                  id="visit-notes"
                  rows={2}
                  className="field-textarea"
                  placeholder="E.g., want to inspect parking space, afternoon natural light..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                />
              </div>

              <button
                type="submit"
                className="btn btn-primary"
                style={{ width: '100%' }}
                disabled={submitting}
              >
                {submitting ? 'Submitting Request...' : 'Confirm Visit Request'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
