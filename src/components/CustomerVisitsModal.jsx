import React from 'react';
import { CalendarCheck, MapPin, Video, X } from 'lucide-react';
import { formatPriceINR } from '../utils/format.js';

export default function CustomerVisitsModal({
  isOpen,
  visits,
  user,
  onUpdateStatus,
  onClose,
}) {
  if (!isOpen) return null;

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-head">
          <div>
            <h3>{user?.role === 'owner' ? 'Customer Visit Requests' : 'My Requested Visits'}</h3>
            <div style={{ fontSize: 13.5, color: 'var(--ink-muted)' }}>
              {user?.role === 'owner'
                ? 'Confirm or manage flat tours requested by prospective buyers.'
                : 'Track confirmation status for your upcoming flat tours.'}
            </div>
          </div>
          <button type="button" className="icon-close" onClick={onClose} aria-label="Close">
            <X size={18} />
          </button>
        </div>

        <div className="modal-body">
          {visits.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '32px 12px', color: 'var(--ink-muted)' }}>
              <CalendarCheck size={38} color="var(--accent)" style={{ margin: '0 auto 10px' }} />
              <p style={{ margin: 0 }}>
                {user?.role === 'owner'
                  ? 'No customer visit requests yet.'
                  : 'No visit requests yet. Click "Request Visit" on any flat to schedule one.'}
              </p>
            </div>
          ) : (
            <div style={{ display: 'grid', gap: 14 }}>
              {visits.map((visit) => (
                <div
                  key={visit.id}
                  style={{
                    border: '1px solid var(--border)',
                    borderRadius: 14,
                    padding: 16,
                    background: 'var(--bg)',
                    display: 'flex',
                    justifyContent: 'space-between',
                    gap: 16,
                    flexWrap: 'wrap',
                  }}
                >
                  <div style={{ flex: 1, minWidth: 240 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
                      <span className={`status-pill status-${visit.status}`}>{visit.status}</span>
                      <span style={{ fontSize: 12.5, color: 'var(--ink-muted)' }}>
                        {visit.visitType === 'Video Walkthrough' && (
                          <Video size={13} style={{ verticalAlign: 'middle', marginRight: 4 }} />
                        )}
                        {visit.visitType}
                      </span>
                    </div>

                    <div style={{ fontWeight: 700, fontSize: 15.5 }}>
                      {visit.property?.title || 'Flat Listing'}
                    </div>
                    {visit.property && (
                      <div style={{ fontSize: 13, color: 'var(--ink-muted)', marginTop: 2 }}>
                        <MapPin size={13} style={{ verticalAlign: 'middle', marginRight: 4 }} />
                        {visit.property.location}, {visit.property.city} &bull;{' '}
                        {formatPriceINR(visit.property.price)}
                      </div>
                    )}

                    <div style={{ fontSize: 13.5, marginTop: 8 }}>
                      <strong>Scheduled:</strong> {visit.preferredDate} ({visit.timeSlot})
                    </div>

                    {user?.role === 'owner' && (
                      <div style={{ fontSize: 13, color: 'var(--ink-muted)', marginTop: 4 }}>
                        <strong>Customer:</strong> {visit.customerName} ({visit.customerEmail},{' '}
                        {visit.customerPhone})
                      </div>
                    )}

                    {visit.notes && (
                      <div style={{ fontSize: 13, color: 'var(--ink-muted)', marginTop: 4 }}>
                        <strong>Note:</strong> {visit.notes}
                      </div>
                    )}
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                    {user?.role === 'owner' ? (
                      <>
                        {visit.status !== 'Confirmed' && (
                          <button
                            type="button"
                            className="btn btn-primary btn-sm"
                            onClick={() => onUpdateStatus(visit.id, 'Confirmed')}
                          >
                            Confirm
                          </button>
                        )}
                        {visit.status !== 'Completed' && (
                          <button
                            type="button"
                            className="btn btn-secondary btn-sm"
                            onClick={() => onUpdateStatus(visit.id, 'Completed')}
                          >
                            Mark Completed
                          </button>
                        )}
                        {visit.status !== 'Cancelled' && (
                          <button
                            type="button"
                            className="btn btn-danger-soft btn-sm"
                            onClick={() => onUpdateStatus(visit.id, 'Cancelled')}
                          >
                            Cancel
                          </button>
                        )}
                      </>
                    ) : (
                      visit.status !== 'Cancelled' &&
                      visit.status !== 'Completed' && (
                        <button
                          type="button"
                          className="btn btn-danger-soft btn-sm"
                          onClick={() => onUpdateStatus(visit.id, 'Cancelled')}
                        >
                          Cancel Request
                        </button>
                      )
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
