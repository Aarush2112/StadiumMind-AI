'use client';

import React, { useState } from 'react';
import { useStadium } from '../contexts/StadiumContext';
import { cn } from '../utils/cn';
import {
  Users,
  CheckCircle,
  Clock,
  Radio,
  UserPlus,
  Send,
  Award
} from 'lucide-react';

export const VolunteerManagement = () => {
  const { state, triggerCriticalAlert } = useStadium();
  const [filter, setFilter] = useState<'All' | 'Available' | 'On Mission'>('All');
  const [newVolName, setNewVolName] = useState('');
  const [newVolRole, setNewVolRole] = useState('Crowd Management');
  const [broadcastMsg, setBroadcastMsg] = useState('');

  const filteredVolunteers = state.volunteers.filter(v => {
    if (filter === 'Available') return v.status === 'Available';
    if (filter === 'On Mission') return v.status === 'On Mission';
    return true;
  });

  const handleRegisterVolunteer = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newVolName.trim()) return;

    // Simulate adding volunteer to local list or trigger alert
    triggerCriticalAlert(
      `Registered volunteer ${newVolName} into role: ${newVolRole} at Gate A concourse.`,
      'Operations'
    );
    setNewVolName('');
  };

  const handleBroadcast = (e: React.FormEvent) => {
    e.preventDefault();
    if (!broadcastMsg.trim()) return;

    triggerCriticalAlert(
      `Broadcast announcement: "${broadcastMsg}" dispatched to all active sectors.`,
      'Operations'
    );
    setBroadcastMsg('');
  };

  return (
    <div className="dashboard-grid animate-fade-in" style={{ width: '100%' }}>
      
      {/* Left Column: Roster & Filters */}
      <div className="panel" style={{ gridColumn: 'span 7', display: 'flex', flexDirection: 'column', gap: '16px' }}>
        <div className="panel-title" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Users size={18} style={{ color: 'var(--accent-secondary)' }} />
            <span>Volunteer Force Management</span>
          </div>
          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Total active roster: {state.volunteers.length}</span>
        </div>

        {/* Filter Toolbar */}
        <div style={{ display: 'flex', gap: '8px' }}>
          <button
            onClick={() => setFilter('All')}
            className={cn('btn', filter === 'All' ? 'btn-primary' : 'btn-secondary')}
            style={{ fontSize: '0.75rem', padding: '6px 12px', height: '32px' }}
          >
            All Force
          </button>
          <button
            onClick={() => setFilter('Available')}
            className={cn('btn', filter === 'Available' ? 'btn-success' : 'btn-secondary')}
            style={{ fontSize: '0.75rem', padding: '6px 12px', height: '32px' }}
          >
            Available ({state.volunteers.filter(v => v.status === 'Available').length})
          </button>
          <button
            onClick={() => setFilter('On Mission')}
            className={cn('btn', filter === 'On Mission' ? 'btn-warning' : 'btn-secondary')}
            style={{ fontSize: '0.75rem', padding: '6px 12px', height: '32px' }}
          >
            On Mission ({state.volunteers.filter(v => v.status === 'On Mission').length})
          </button>
        </div>

        {/* Volunteers Table/Grid */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', overflowY: 'auto', flex: 1, maxHeight: '350px' }}>
          {filteredVolunteers.map(vol => (
            <div
              key={vol.id}
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                padding: '10px 14px',
                borderRadius: '8px',
                background: 'rgba(255,255,255,0.01)',
                border: '1px solid var(--panel-border)',
                fontSize: '0.82rem'
              }}
            >
              <div>
                <span style={{ fontWeight: '600', color: 'var(--text-primary)' }}>{vol.name}</span>
                <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginLeft: '8px' }}>({vol.role})</span>
                <p style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: '2px' }}>Location: {vol.location.label}</p>
              </div>
              <span className={cn('status-badge', vol.status === 'Available' ? 'badge-low' : 'badge-high')}>
                {vol.status}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Right Column: Check-in console & Broadcast */}
      <div className="panel" style={{ gridColumn: 'span 5', display: 'flex', flexDirection: 'column', gap: '20px' }}>
        
        {/* Volunteer Check-in */}
        <div>
          <div className="panel-title" style={{ fontSize: '0.9rem', marginBottom: '12px' }}>
            <UserPlus size={14} style={{ color: 'var(--accent-primary)' }} />
            <span>Shift Entry Check-In</span>
          </div>

          <form onSubmit={handleRegisterVolunteer} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <div className="form-group">
              <label className="form-label" htmlFor="vol-name">Full Name</label>
              <input
                id="vol-name"
                type="text"
                className="form-input"
                value={newVolName}
                onChange={(e) => setNewVolName(e.target.value)}
                placeholder="Enter volunteer name..."
                required
              />
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="vol-role">Sector Assignment Role</label>
              <select
                id="vol-role"
                className="form-input"
                value={newVolRole}
                onChange={(e) => setNewVolRole(e.target.value)}
                style={{ background: 'rgba(255,255,255,0.03)' }}
              >
                <option value="Crowd Management">Crowd Management</option>
                <option value="First Aid Logistics">First Aid Logistics</option>
                <option value="VIP Liaison">VIP Liaison</option>
                <option value="Media Control">Media Control</option>
              </select>
            </div>
            <button type="submit" className="btn btn-primary" style={{ height: '34px', fontSize: '0.8rem' }}>
              Check-In Force Member
            </button>
          </form>
        </div>

        {/* Broadcast Radio */}
        <div style={{ borderTop: '1px solid rgba(255,255,255,0.08)', paddingTop: '16px' }}>
          <div className="panel-title" style={{ fontSize: '0.9rem', marginBottom: '12px' }}>
            <Radio size={14} style={{ color: 'var(--accent-secondary)' }} />
            <span>Broadcast Operations Link</span>
          </div>

          <form onSubmit={handleBroadcast} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <div className="form-group">
              <label className="form-label" htmlFor="broadcast-msg">Broadcast Message</label>
              <textarea
                id="broadcast-msg"
                className="form-textarea"
                rows={2}
                value={broadcastMsg}
                onChange={(e) => setBroadcastMsg(e.target.value)}
                placeholder="Alert all force sectors of weather change, gate closures, or VIP arrivals..."
                required
              />
            </div>
            <button type="submit" className="btn btn-secondary" style={{ height: '34px', fontSize: '0.8rem' }}>
              <Send size={12} /> Broadcast
            </button>
          </form>
        </div>

      </div>

    </div>
  );
};
export default VolunteerManagement;
