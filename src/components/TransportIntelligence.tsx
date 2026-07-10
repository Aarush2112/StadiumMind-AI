'use client';

import React, { useState } from 'react';
import { useStadium } from '../contexts/StadiumContext';
import { cn } from '../utils/cn';
import {
  Bus,
  TrendingUp,
  AlertOctagon,
  CheckCircle,
  Clock,
  ArrowRightLeft,
  ShieldAlert,
  Gauge
} from 'lucide-react';

export const TransportIntelligence = () => {
  const { triggerCriticalAlert } = useStadium();
  const [shuttleCount, setShuttleCount] = useState(12);
  const [egressRoute, setEgressRoute] = useState('Default (Gate B Metro)');
  const [metroStatus, setMetroStatus] = useState<'Normal' | 'Delayed' | 'Suspended'>('Normal');

  const dispatchShuttle = () => {
    setShuttleCount(prev => prev + 1);
    triggerCriticalAlert('Dispatched supplementary shuttle bus to Gate B plaza link.', 'Transport');
  };

  const rerouteEgress = (route: string) => {
    setEgressRoute(route);
    triggerCriticalAlert(`Egress paths updated: Redirecting flow to ${route}.`, 'Transport');
  };

  const handleMetroStatusChange = (status: 'Normal' | 'Delayed' | 'Suspended') => {
    setMetroStatus(status);
    triggerCriticalAlert(`Metro Line 1 status changed to ${status}.`, 'Transport');
  };

  return (
    <div className="dashboard-grid animate-fade-in" style={{ width: '100%' }}>
      
      {/* 1. Metro Status and Operations (Left Column) */}
      <div className="panel" style={{ gridColumn: 'span 6', display: 'flex', flexDirection: 'column', gap: '18px' }}>
        <div className="panel-title">
          <ArrowRightLeft size={16} style={{ color: 'var(--accent-secondary)' }} />
          <span>Metro Rail Command</span>
        </div>

        <div style={{ display: 'flex', gap: '12px' }}>
          <button
            onClick={() => handleMetroStatusChange('Normal')}
            className={cn('btn', metroStatus === 'Normal' ? 'btn-success' : 'btn-secondary')}
            style={{ flex: 1, fontSize: '0.8rem' }}
          >
            <CheckCircle size={14} /> Normal
          </button>
          <button
            onClick={() => handleMetroStatusChange('Delayed')}
            className={cn('btn', metroStatus === 'Delayed' ? 'btn-warning' : 'btn-secondary')}
            style={{ flex: 1, fontSize: '0.8rem' }}
          >
            <Clock size={14} /> Delayed
          </button>
          <button
            onClick={() => handleMetroStatusChange('Suspended')}
            className={cn('btn', metroStatus === 'Suspended' ? 'btn-danger' : 'btn-secondary')}
            style={{ flex: 1, fontSize: '0.8rem' }}
          >
            <AlertOctagon size={14} /> Suspended
          </button>
        </div>

        <div style={{ background: 'rgba(255,255,255,0.02)', padding: '14px', borderRadius: '10px', border: '1px solid var(--panel-border)', display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <h4 style={{ fontSize: '0.78rem', textTransform: 'uppercase', color: 'var(--text-muted)' }}>Metro Line 1 Egress Metrics</h4>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem' }}>
            <span>Current Train Headway:</span>
            <span style={{ color: 'var(--text-primary)', fontWeight: 'bold' }}>{metroStatus === 'Normal' ? '3 mins' : metroStatus === 'Delayed' ? '12 mins' : 'N/A'}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem' }}>
            <span>Station Platform Congestion:</span>
            <span style={{ color: metroStatus === 'Suspended' ? 'var(--accent-danger)' : 'var(--accent-primary)', fontWeight: 'bold' }}>
              {metroStatus === 'Normal' ? '35% (Light)' : metroStatus === 'Delayed' ? '78% (Heavy)' : '98% (Critical Overflow)'}
            </span>
          </div>
        </div>
      </div>

      {/* 2. Shuttle Bus Command (Right Column) */}
      <div className="panel" style={{ gridColumn: 'span 6', display: 'flex', flexDirection: 'column', gap: '18px' }}>
        <div className="panel-title">
          <Bus size={16} style={{ color: 'var(--accent-primary)' }} />
          <span>Shuttle Dispatch Console</span>
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <span style={{ fontSize: '1.8rem', fontWeight: '800', color: 'var(--accent-primary)', fontFamily: 'var(--font-mono)' }}>{shuttleCount}</span>
            <span style={{ fontSize: '0.72rem', display: 'block', color: 'var(--text-muted)' }}>Active Egress Shuttle Buses</span>
          </div>
          <button onClick={dispatchShuttle} className="btn btn-primary" style={{ fontSize: '0.8rem', padding: '8px 14px' }}>
            Dispatch Extra Bus
          </button>
        </div>

        <div style={{ background: 'rgba(255,255,255,0.02)', padding: '14px', borderRadius: '10px', border: '1px solid var(--panel-border)', display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <h4 style={{ fontSize: '0.78rem', textTransform: 'uppercase', color: 'var(--text-muted)' }}>Egress Route Directives</h4>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem' }}>
            <span>Egress Configuration:</span>
            <span style={{ color: 'var(--text-primary)', fontWeight: 'bold' }}>{egressRoute}</span>
          </div>
        </div>

        <div style={{ display: 'flex', gap: '8px' }}>
          <button onClick={() => rerouteEgress('Default (Gate B Metro)')} className="btn btn-secondary" style={{ flex: 1, fontSize: '0.75rem' }}>
            Route A (Gate B)
          </button>
          <button onClick={() => rerouteEgress('Alternative (Gate D Shuttle Loop)')} className="btn btn-secondary" style={{ flex: 1, fontSize: '0.75rem' }}>
            Route B (Gate D)
          </button>
        </div>
      </div>

    </div>
  );
};
export default TransportIntelligence;
