'use client';

import React, { useState } from 'react';
import { useStadium } from '../contexts/StadiumContext';
import { cn } from '../utils/cn';
import {
  HeartPulse,
  Hospital,
  Activity,
  Plus,
  Users,
  AlertTriangle,
  Move
} from 'lucide-react';

export const MedicalOperations = () => {
  const { state, triggerCriticalAlert } = useStadium();
  const [selectedResponder, setSelectedResponder] = useState<string>('');
  const [targetLocation, setTargetLocation] = useState<string>('concourse_a');

  const activeCases = state.incidents.filter(i => 
    i.status !== 'Resolved' && 
    (i.type === 'Heat Exhaustion' || i.type.toLowerCase().includes('medical'))
  );

  const handleRelocateResponder = () => {
    if (!selectedResponder) return;
    const responder = state.medicalResponders.find(m => m.id === selectedResponder);
    if (!responder) return;
    
    // Simulate updating location in mock logic
    triggerCriticalAlert(`Relocating medical team ${responder.name} to sector ${targetLocation}.`, 'Medical');
  };

  const handleDeclareShortage = () => {
    triggerCriticalAlert('Critically low first-aid inventory detected at South Sector Station. Directing support.', 'Medical');
  };

  return (
    <div className="dashboard-grid animate-fade-in" style={{ width: '100%' }}>
      
      {/* 1. Patient Operations & Station Capacities */}
      <div className="panel" style={{ gridColumn: 'span 7', display: 'flex', flexDirection: 'column', gap: '16px' }}>
        <div className="panel-title">
          <Hospital size={16} style={{ color: 'var(--accent-primary)' }} />
          <span>First-Aid Station Capacity</span>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
          <div style={{ background: 'rgba(255,255,255,0.02)', padding: '12px', borderRadius: '8px', border: '1px solid var(--panel-border)' }}>
            <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Main Medical Command Hub</span>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginTop: '6px' }}>
              <span style={{ fontSize: '1.4rem', fontWeight: '800', color: 'var(--text-primary)' }}>4 / 15</span>
              <span style={{ fontSize: '0.72rem', color: 'var(--accent-primary)' }}>26% Capacity</span>
            </div>
          </div>
          <div style={{ background: 'rgba(255,255,255,0.02)', padding: '12px', borderRadius: '8px', border: '1px solid var(--panel-border)' }}>
            <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>South Wing First Aid</span>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginTop: '6px' }}>
              <span style={{ fontSize: '1.4rem', fontWeight: '800', color: 'var(--text-primary)' }}>9 / 10</span>
              <span style={{ fontSize: '0.72rem', color: 'var(--accent-danger)' }}>90% Capacity</span>
            </div>
          </div>
        </div>

        <div>
          <h4 style={{ fontSize: '0.8rem', textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '4px' }}>
            <Activity size={14} style={{ color: 'var(--accent-primary)' }} />
            Active Medical Incidents ({activeCases.length})
          </h4>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {activeCases.length === 0 ? (
              <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontStyle: 'italic', padding: '10px 0' }}>No active heat injuries or medical events.</p>
            ) : (
              activeCases.map(c => (
                <div key={c.id} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', background: 'rgba(255,23,68,0.02)', border: '1px solid rgba(255,23,68,0.1)', padding: '8px 12px', borderRadius: '6px' }}>
                  <span>{c.type} at {c.location.label}</span>
                  <span style={{ color: 'var(--accent-danger)', fontWeight: 'bold' }}>{c.status}</span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* 2. Responder Roster & Dispatch controls */}
      <div className="panel" style={{ gridColumn: 'span 5', display: 'flex', flexDirection: 'column', gap: '16px' }}>
        <div className="panel-title">
          <HeartPulse size={16} style={{ color: 'var(--accent-danger)' }} />
          <span>Active Paramedic Units</span>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', maxHeight: '180px', overflowY: 'auto' }}>
          {state.medicalResponders.map(med => (
            <div key={med.id} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', padding: '8px', borderBottom: '1px solid rgba(255,255,255,0.03)' }}>
              <span>{med.name}</span>
              <span className={cn('status-badge', med.status === 'Ready' ? 'badge-low' : 'badge-high')}>{med.status}</span>
            </div>
          ))}
        </div>

        {/* Command actions */}
        <div style={{ borderTop: '1px solid rgba(255,255,255,0.08)', paddingTop: '12px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <div className="form-group">
            <label className="form-label" htmlFor="relocate-unit">Select Paramedic Unit</label>
            <select
              id="relocate-unit"
              className="form-input"
              value={selectedResponder}
              onChange={(e) => setSelectedResponder(e.target.value)}
              style={{ background: 'rgba(255,255,255,0.03)' }}
            >
              <option value="">-- Choose Unit --</option>
              {state.medicalResponders.map(m => (
                <option key={m.id} value={m.id}>{m.name} ({m.status})</option>
              ))}
            </select>
          </div>

          <div style={{ display: 'flex', gap: '8px' }}>
            <button
              onClick={handleRelocateResponder}
              disabled={!selectedResponder}
              className="btn btn-primary"
              style={{ flex: 1, fontSize: '0.78rem', height: '34px' }}
            >
              <Move size={14} /> Relocate Unit
            </button>
            <button
              onClick={handleDeclareShortage}
              className="btn btn-secondary"
              style={{ fontSize: '0.78rem', height: '34px', borderColor: 'var(--accent-danger)', color: 'var(--accent-danger)' }}
            >
              <AlertTriangle size={14} /> Shortage
            </button>
          </div>
        </div>

      </div>

    </div>
  );
};
export default MedicalOperations;
