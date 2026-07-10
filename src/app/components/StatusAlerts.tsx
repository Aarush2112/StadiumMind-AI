'use client';

import React from 'react';
import { useStadium } from '../../contexts/StadiumContext';
import { cn } from '../../utils/cn';
import { AlertTriangle, Bell, X, Check } from 'lucide-react';

export const StatusAlerts = () => {
  const { activeNotification, acknowledgeAlert, dismissNotification } = useStadium();

  if (!activeNotification) return null;

  const isCritical = activeNotification.severity === 'Critical';

  return (
    <div
      role="alert"
      className={cn('panel animate-fade-in', isCritical ? 'blink-alert' : '')}
      style={{
        position: 'fixed',
        bottom: '24px',
        right: '24px',
        width: '380px',
        zIndex: 1000,
        border: `2px solid ${isCritical ? 'var(--accent-danger)' : 'var(--accent-warning)'}`,
        background: 'rgba(12, 16, 25, 0.95)',
        padding: '16px',
        borderRadius: '12px',
        boxShadow: 'var(--shadow-lg)'
      }}
    >
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: '12px' }}>
        <div
          style={{
            padding: '8px',
            borderRadius: '8px',
            background: isCritical ? 'rgba(255, 23, 68, 0.15)' : 'rgba(255, 196, 0, 0.15)',
            color: isCritical ? 'var(--accent-danger)' : 'var(--accent-warning)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}
        >
          {isCritical ? <AlertTriangle size={20} /> : <Bell size={20} />}
        </div>

        <div style={{ flex: 1 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '4px' }}>
            <span
              className={cn('status-badge', isCritical ? 'badge-critical' : 'badge-medium')}
              style={{ fontSize: '0.65rem' }}
            >
              {activeNotification.severity} ALERT
            </span>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
              {new Date(activeNotification.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </span>
          </div>
          <p style={{ fontSize: '0.85rem', fontWeight: '500', color: 'var(--text-primary)', lineHeight: '1.4' }}>
            {activeNotification.message}
          </p>

          <div style={{ display: 'flex', gap: '8px', marginTop: '12px' }}>
            <button
              onClick={() => acknowledgeAlert(activeNotification.id)}
              className="btn btn-success"
              style={{
                flex: 1,
                fontSize: '0.8rem',
                padding: '6px 12px',
                borderRadius: '6px',
                height: '32px'
              }}
            >
              <Check size={14} />
              Acknowledge
            </button>
            <button
              onClick={dismissNotification}
              className="btn btn-secondary"
              style={{
                fontSize: '0.8rem',
                padding: '6px',
                borderRadius: '6px',
                width: '32px',
                height: '32px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
              title="Dismiss Alert"
              aria-label="Dismiss Alert"
            >
              <X size={14} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
export default StatusAlerts;
