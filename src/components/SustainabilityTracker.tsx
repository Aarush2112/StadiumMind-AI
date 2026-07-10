'use client';

import React, { useState } from 'react';
import { useStadium } from '../contexts/StadiumContext';
import { cn } from '../utils/cn';
import {
  Leaf,
  Zap,
  Droplet,
  Trash2,
  Globe,
  Sun,
  ShieldCheck
} from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';

export const SustainabilityTracker = () => {
  const { state, triggerCriticalAlert } = useStadium();
  const [solarActive, setSolarActive] = useState(false);
  const [waterSaving, setWaterSaving] = useState(false);

  const toggleSolarOverride = () => {
    setSolarActive(prev => !prev);
    if (!solarActive) {
      triggerCriticalAlert('Auxiliary Solar Panel Arrays activated. Offset rate increased by 25%.', 'Operations');
    } else {
      triggerCriticalAlert('Auxiliary Solar Panel Arrays deactivated. Reverting grid feed.', 'Operations');
    }
  };

  const toggleWaterSaving = () => {
    setWaterSaving(prev => !prev);
    if (!waterSaving) {
      triggerCriticalAlert('Flow restrictor valves activated for concourse restrooms. Water drawdown rate reduced.', 'Operations');
    } else {
      triggerCriticalAlert('Flow restrictor valves deactivated. Concourse pressure restored.', 'Operations');
    }
  };

  const chartData = [
    { name: 'Organic', Weight: state.sustainability.wasteCollectedKg * 0.4 },
    { name: 'Recycled', Weight: state.sustainability.wasteCollectedKg * 0.35 },
    { name: 'Compost', Weight: state.sustainability.wasteCollectedKg * 0.15 },
    { name: 'Landfill', Weight: state.sustainability.wasteCollectedKg * 0.10 }
  ];

  return (
    <div className="dashboard-grid animate-fade-in" style={{ width: '100%' }}>
      
      {/* 1. Eco KPIs Grid (Left Column) */}
      <div className="panel" style={{ gridColumn: 'span 7', display: 'flex', flexDirection: 'column', gap: '20px' }}>
        <div className="panel-title">
          <Leaf size={18} style={{ color: 'var(--accent-primary)' }} />
          <span>Eco-Infrastructure Diagnostics</span>
        </div>

        {/* 4 KPIs grid */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
          <div className="kpi-card">
            <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Grid Energy Draw</span>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginTop: '4px' }}>
              <span className="kpi-value" style={{ fontSize: '1.25rem' }}>
                {solarActive ? (state.sustainability.energyUsageKwh * 0.75).toFixed(0) : state.sustainability.energyUsageKwh} kWh
              </span>
              <Zap size={14} style={{ color: 'var(--accent-secondary)' }} />
            </div>
          </div>

          <div className="kpi-card">
            <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Water Drawdown</span>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginTop: '4px' }}>
              <span className="kpi-value" style={{ fontSize: '1.25rem' }}>
                {waterSaving ? (state.sustainability.waterUsageLiters * 0.8).toFixed(0) : state.sustainability.waterUsageLiters} Liters
              </span>
              <Droplet size={14} style={{ color: 'var(--accent-primary)' }} />
            </div>
          </div>

          <div className="kpi-card">
            <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Waste Diverted</span>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginTop: '4px' }}>
              <span className="kpi-value" style={{ fontSize: '1.25rem' }}>{state.sustainability.wasteCollectedKg.toFixed(0)} kg</span>
              <Trash2 size={14} style={{ color: 'var(--accent-warning)' }} />
            </div>
          </div>

          <div className="kpi-card">
            <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Carbon Offset</span>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginTop: '4px' }}>
              <span className="kpi-value" style={{ fontSize: '1.25rem' }}>
                {solarActive ? (state.sustainability.carbonOffsetKg * 1.25).toFixed(0) : state.sustainability.carbonOffsetKg} kg CO2
              </span>
              <Globe size={14} style={{ color: 'var(--accent-secondary)' }} />
            </div>
          </div>
        </div>

        {/* Waste Distribution chart */}
        <div style={{ flex: 1, minHeight: '180px' }}>
          <h4 style={{ fontSize: '0.8rem', textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: '8px' }}>Recycling Stream Allocation (kg)</h4>
          <ResponsiveContainer width="100%" height={160}>
            <BarChart data={chartData}>
              <XAxis dataKey="name" stroke="var(--text-muted)" fontSize={10} tickLine={false} />
              <YAxis stroke="var(--text-muted)" fontSize={10} tickLine={false} />
              <Tooltip cursor={{ fill: 'rgba(255,255,255,0.02)' }} />
              <Bar dataKey="Weight" fill="var(--accent-primary)" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* 2. Micro-Grid Solar Controls (Right Column) */}
      <div className="panel" style={{ gridColumn: 'span 5', display: 'flex', flexDirection: 'column', gap: '20px' }}>
        <div className="panel-title">
          <Sun size={16} style={{ color: 'var(--accent-secondary)' }} />
          <span>Micro-Grid Infrastructure Console</span>
        </div>

        {/* Solar Override Box */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          
          <button
            onClick={toggleSolarOverride}
            className={cn('btn', solarActive ? 'btn-success' : 'btn-secondary')}
            style={{ justifyContent: 'space-between', padding: '14px', fontSize: '0.85rem' }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Sun size={16} />
              <span>Solar Array Grid Feed</span>
            </div>
            <span style={{ fontWeight: 'bold' }}>{solarActive ? 'ACTIVE' : 'STANDBY'}</span>
          </button>

          <button
            onClick={toggleWaterSaving}
            className={cn('btn', waterSaving ? 'btn-success' : 'btn-secondary')}
            style={{ justifyContent: 'space-between', padding: '14px', fontSize: '0.85rem' }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Droplet size={16} />
              <span>Water Restrictor Valves</span>
            </div>
            <span style={{ fontWeight: 'bold' }}>{waterSaving ? 'ACTIVE' : 'STANDBY'}</span>
          </button>

        </div>

        {/* Stats and Efficiency summary */}
        <div style={{ background: 'rgba(255,255,255,0.02)', padding: '14px', borderRadius: '10px', border: '1px dashed var(--panel-border)', display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '0.8rem' }}>
          <h4 style={{ fontSize: '0.78rem', textTransform: 'uppercase', color: 'var(--text-muted)' }}>Eco Diagnostics</h4>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span>Grid Dependency:</span>
            <span style={{ color: solarActive ? 'var(--accent-primary)' : 'var(--text-primary)', fontWeight: 'bold' }}>
              {solarActive ? '75% (Low)' : '100% (High)'}
            </span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span>Water Flow Restriction:</span>
            <span style={{ color: waterSaving ? 'var(--accent-primary)' : 'var(--text-primary)', fontWeight: 'bold' }}>
              {waterSaving ? 'Active (-20%)' : 'None'}
            </span>
          </div>
        </div>

      </div>

    </div>
  );
};
export default SustainabilityTracker;
