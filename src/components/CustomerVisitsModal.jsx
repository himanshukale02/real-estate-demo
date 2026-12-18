import React from 'react';
import { CalendarCheck, MapPin, Video, X } from 'lucide-react';
import { formatPriceINR } from '../utils/format.js';

function ModalVisitCard({ visit, isOwner, onUpdateStatus }) {
  const isActionable = visit.status === 'Pending' || visit.status === 'Confirmed';

  return (
    <div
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

        {isOwner && (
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

      {isActionable && (
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          {isOwner ? (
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
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => onUpdateStatus(visit.id, 'Completed')}
              >
                Mark Completed
              </button>
              <button
                type="button"
                className="btn btn-danger-soft btn-sm"
                onClick={() => onUpdateStatus(visit.id, 'Cancelled')}
              >
                Cancel
              </button>
            </>
          ) : (
            <button
              type="button"
              className="btn btn-danger-soft btn-sm"
              onClick={() => onUpdateStatus(visit.id, 'Cancelled')}
            >
              Cancel Request
            </button>
          )}
        </div>
      )}
    </div>
  );
}

export default function CustomerVisitsModal({
  isOpen,
  visits,
  user,
  onUpdateStatus,
  onClose,
}) {
  if (!isOpen) return null;

  const isOwner = user?.role === 'owner';
  const activeVisits = visits.filter((v) => v.status === 'Pending' || v.status === 'Confirmed');
  const pastVisits = visits.filter((v) => v.status === 'Completed' || v.status === 'Cancelled');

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
            <div style={{ display: 'grid', gap: 20 }}>
              <div>
                <h4 style={{ margin: '0 0 10px', fontSize: 15 }}>
                  Upcoming &amp; Active Visits ({activeVisits.length})
                </h4>
                {activeVisits.length === 0 ? (
                  <p style={{ margin: 0, fontSize: 13.5, color: 'var(--ink-muted)' }}>
                    No active visits right now.
                  </p>
                ) : (
                  <div style={{ display: 'grid', gap: 12 }}>
                    {activeVisits.map((visit) => (
                      <ModalVisitCard
                        key={visit.id}
                        visit={visit}
                        isOwner={isOwner}
                        onUpdateStatus={onUpdateStatus}
                      />
                    ))}
                  </div>
                )}
              </div>

              {pastVisits.length > 0 && (
                <div>
                  <h4 style={{ margin: '0 0 10px', fontSize: 15, color: 'var(--ink-muted)' }}>
                    Past Visits ({pastVisits.length})
                  </h4>
                  <div style={{ display: 'grid', gap: 12 }}>
                    {pastVisits.map((visit) => (
                      <ModalVisitCard
                        key={visit.id}
                        visit={visit}
                        isOwner={isOwner}
                        onUpdateStatus={onUpdateStatus}
                      />
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
