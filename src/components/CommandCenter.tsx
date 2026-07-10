'use client';

import React, { useState, useEffect } from 'react';
import { useStadium } from '../contexts/StadiumContext';
import { cn } from '../utils/cn';
import {
  Users,
  ShieldAlert,
  Volleyball,
  Train,
  Zap,
  Trash2,
  Droplet,
  CloudSun,
  TrendingUp,
  AlertOctagon,
  CheckCircle,
  Clock
} from 'lucide-react';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';

export const CommandCenter = () => {
  const { state, acknowledgeAlert } = useStadium();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const activeIncidents = state.incidents.filter(i => i.status !== 'Resolved');
  const activeAlerts = state.alerts.filter(a => !a.acknowledged);

  // Generate chart data based on gate flows
  const gateData = Object.entries(state.gateFlowRates).map(([name, flow]) => ({
    name,
    Flow: flow,
    Capacity: 400
  }));

  return (
    <div className="dashboard-grid animate-fade-in" style={{ width: '100%' }}>
      
      {/* 1. Live KPIs Row */}
      <div style={{ gridColumn: 'span 12', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '16px' }}>
        
        {/* Attendance */}
        <div className="panel" style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-muted)' }}>
            <span style={{ fontSize: '0.8rem', fontWeight: 'bold', textTransform: 'uppercase' }}>Attendance</span>
            <Users size={16} style={{ color: 'var(--accent-secondary)' }} />
          </div>
          <h3 style={{ fontSize: '1.75rem', fontWeight: '800' }}>
            {state.attendance.toLocaleString()}
          </h3>
          <span style={{ fontSize: '0.75rem', color: 'var(--accent-secondary)' }}>
            {((state.attendance / state.maxCapacity) * 100).toFixed(1)}% Capacity
          </span>
        </div>

        {/* Active Incidents */}
        <div className="panel" style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-muted)' }}>
            <span style={{ fontSize: '0.8rem', fontWeight: 'bold', textTransform: 'uppercase' }}>Active Incidents</span>
            <ShieldAlert size={16} style={{ color: 'var(--accent-danger)' }} />
          </div>
          <h3 style={{ fontSize: '1.75rem', fontWeight: '800', color: activeIncidents.length > 0 ? 'var(--accent-danger)' : 'var(--text-primary)' }}>
            {activeIncidents.length}
          </h3>
          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
            {state.incidents.filter(i => i.status === 'Resolved').length} Resolved Incidents
          </span>
        </div>

        {/* Volunteers */}
        <div className="panel" style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-muted)' }}>
            <span style={{ fontSize: '0.8rem', fontWeight: 'bold', textTransform: 'uppercase' }}>Active Volunteers</span>
            <Users size={16} style={{ color: 'var(--accent-primary)' }} />
          </div>
          <h3 style={{ fontSize: '1.75rem', fontWeight: '800' }}>
            {state.volunteers.filter(v => v.status === 'On Mission').length} / {state.volunteers.length}
          </h3>
          <span style={{ fontSize: '0.75rem', color: 'var(--accent-primary)' }}>
            {state.volunteers.filter(v => v.status === 'Available').length} Standby / Ready
          </span>
        </div>

        {/* Transit Status */}
        <div className="panel" style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-muted)' }}>
            <span style={{ fontSize: '0.8rem', fontWeight: 'bold', textTransform: 'uppercase' }}>Delayed Transit</span>
            <Train size={16} style={{ color: 'var(--accent-purple)' }} />
          </div>
          <h3 style={{ fontSize: '1.75rem', fontWeight: '800' }}>
            {state.transportRoutes.filter(r => r.status === 'Delayed').length}
          </h3>
          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
            Out of {state.transportRoutes.length} channels
          </span>
        </div>

        {/* Solar Generation */}
        <div className="panel" style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-muted)' }}>
            <span style={{ fontSize: '0.8rem', fontWeight: 'bold', textTransform: 'uppercase' }}>Renewable Power</span>
            <Zap size={16} style={{ color: 'var(--accent-warning)' }} />
          </div>
          <h3 style={{ fontSize: '1.75rem', fontWeight: '800' }}>
            {((state.sustainability.solarGenerationKwh / state.sustainability.energyUsageKwh) * 100).toFixed(0)}%
          </h3>
          <span style={{ fontSize: '0.75rem', color: 'var(--accent-warning)' }}>
            {state.sustainability.solarGenerationKwh} kW Solar Gen
          </span>
        </div>

      </div>

      {/* 2. Middle Row: Live Alerts & Gate Flows Chart */}
      {/* Active Alerts Feed */}
      <div className="panel" style={{ gridColumn: 'span 5', display: 'flex', flexDirection: 'column', maxHeight: '420px', overflow: 'hidden' }}>
        <div className="panel-title">
          <AlertOctagon size={16} style={{ color: 'var(--accent-danger)' }} />
          <span>Active Command Alerts</span>
        </div>
        <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {activeAlerts.length === 0 ? (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', color: 'var(--text-muted)', gap: '8px' }}>
              <CheckCircle size={32} style={{ color: 'var(--accent-primary)' }} />
              <p style={{ fontSize: '0.85rem' }}>All operational alerts acknowledged.</p>
            </div>
          ) : (
            activeAlerts.map(alert => {
              const isCritical = alert.severity === 'Critical';
              return (
                <div
                  key={alert.id}
                  style={{
                    padding: '12px',
                    borderRadius: '10px',
                    background: isCritical ? 'rgba(255, 23, 68, 0.04)' : 'rgba(255, 196, 0, 0.04)',
                    border: `1px solid ${isCritical ? 'rgba(255, 23, 68, 0.2)' : 'rgba(255, 196, 0, 0.2)'}`,
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '8px'
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span className={cn('status-badge', isCritical ? 'badge-critical' : 'badge-medium')} style={{ fontSize: '0.6rem' }}>
                      {alert.type}
                    </span>
                    <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <Clock size={10} />
                      {new Date(alert.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                  <p style={{ fontSize: '0.82rem', fontWeight: '500', color: 'var(--text-primary)' }}>
                    {alert.message}
                  </p>
                  <button
                    onClick={() => acknowledgeAlert(alert.id)}
                    className="btn btn-secondary"
                    style={{ fontSize: '0.75rem', padding: '4px 8px', alignSelf: 'flex-end', height: '24px' }}
                  >
                    Acknowledge
                  </button>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Gate Flows Chart */}
      <div className="panel" style={{ gridColumn: 'span 7', display: 'flex', flexDirection: 'column', height: '420px' }}>
        <div className="panel-title">
          <TrendingUp size={16} style={{ color: 'var(--accent-secondary)' }} />
          <span>Live Gate Inflow Rates (people / minute)</span>
        </div>
        <div style={{ flex: 1, width: '100%', height: '100%', minHeight: '280px' }}>
          {mounted ? (
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={gateData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorFlow" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="var(--accent-secondary)" stopOpacity={0.4}/>
                    <stop offset="95%" stopColor="var(--accent-secondary)" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="name" stroke="var(--text-muted)" fontSize={11} />
                <YAxis stroke="var(--text-muted)" fontSize={11} domain={[0, 400]} />
                <Tooltip
                  contentStyle={{
                    background: 'rgba(16, 20, 30, 0.95)',
                    border: '1px solid var(--panel-border)',
                    borderRadius: '8px',
                    color: 'var(--text-primary)',
                    fontFamily: 'var(--font-sans)',
                    fontSize: '0.8rem'
                  }}
                />
                <Area type="monotone" dataKey="Flow" stroke="var(--accent-secondary)" strokeWidth={2} fillOpacity={1} fill="url(#colorFlow)" name="Flow Rate" />
              </AreaChart>
            </ResponsiveContainer>
          ) : (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', color: 'var(--text-muted)' }}>
              Loading Live Telemetry Chart...
            </div>
          )}
        </div>
      </div>

      {/* 3. Bottom Row: Queue times & Weather Widget */}
      {/* Food Queue wait times */}
      <div className="panel" style={{ gridColumn: 'span 6', display: 'flex', flexDirection: 'column' }}>
        <div className="panel-title">
          <span>Concession Queue Wait Times</span>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          {Object.entries(state.foodQueueTimes).map(([name, time]) => {
            const isHigh = time > 20;
            const progressWidth = Math.min(100, (time / 30) * 100);
            return (
              <div key={name} style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem' }}>
                  <span style={{ color: 'var(--text-primary)', fontWeight: '500' }}>{name}</span>
                  <span style={{ color: isHigh ? 'var(--accent-danger)' : 'var(--accent-primary)', fontWeight: 'bold' }}>
                    {time} mins wait
                  </span>
                </div>
                <div style={{ width: '100%', height: '6px', background: 'rgba(255,255,255,0.05)', borderRadius: '4px', overflow: 'hidden' }}>
                  <div
                    style={{
                      width: `${progressWidth}%`,
                      height: '100%',
                      background: isHigh ? 'var(--accent-danger)' : 'var(--accent-primary)',
                      borderRadius: '4px',
                      transition: 'width 0.5s ease'
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Weather & Sustainability Widget */}
      <div className="panel" style={{ gridColumn: 'span 6', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
        
        {/* Weather */}
        <div style={{ borderRight: '1px solid rgba(255,255,255,0.08)', paddingRight: '16px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          <div className="panel-title" style={{ borderBottom: 'none', paddingBottom: '0', marginBottom: '8px' }}>
            <CloudSun size={16} style={{ color: 'var(--accent-warning)' }} />
            <span>Weather Radar</span>
          </div>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', margin: '8px 0' }}>
              <span style={{ fontSize: '2rem', fontWeight: '800' }}>26°C</span>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Clear, Wind 8kt NW</span>
            </div>
            <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
              Humidity: 54%. Rain possibility 10%. Perfect play condition.
            </p>
          </div>
        </div>

        {/* Sustainability overview */}
        <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          <div className="panel-title" style={{ borderBottom: 'none', paddingBottom: '0', marginBottom: '8px' }}>
            <Trash2 size={16} style={{ color: 'var(--accent-primary)' }} />
            <span>Eco Telemetry</span>
          </div>
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', margin: '4px 0' }}>
              <span style={{ color: 'var(--text-secondary)' }}>Waste Recycled</span>
              <span style={{ color: 'var(--accent-primary)', fontWeight: 'bold' }}>{state.sustainability.wasteRecycledPercent}%</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', margin: '4px 0' }}>
              <span style={{ color: 'var(--text-secondary)' }}>Water Saved</span>
              <span style={{ color: 'var(--accent-secondary)', fontWeight: 'bold' }}>14,500L</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', margin: '4px 0' }}>
              <span style={{ color: 'var(--text-secondary)' }}>Carbon Offset</span>
              <span style={{ color: 'var(--accent-primary)', fontWeight: 'bold' }}>{state.sustainability.carbonOffsetKg} kg</span>
            </div>
          </div>
        </div>

      </div>

    </div>
  );
};
export default CommandCenter;
