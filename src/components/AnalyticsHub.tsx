'use client';

import React from 'react';
import { useStadium } from '../contexts/StadiumContext';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  AreaChart,
  Area,
  LineChart,
  Line,
  Legend
} from 'recharts';
import {
  BarChart3,
  TrendingUp,
  Activity,
  Users,
  ShieldAlert,
  Leaf
} from 'lucide-react';

export const AnalyticsHub = () => {
  const { state } = useStadium();

  // 1. Gate flow rates data mapping
  const gateData = [
    { name: 'Gate A', Flow: state.gateFlowRates.gateA, Capacity: 800 },
    { name: 'Gate B', Flow: state.gateFlowRates.gateB, Capacity: 1000 },
    { name: 'Gate C', Flow: state.gateFlowRates.gateC, Capacity: 850 },
    { name: 'Gate D', Flow: state.gateFlowRates.gateD, Capacity: 750 }
  ];

  // 2. Incident Status Counts
  const openCount = state.incidents.filter(i => i.status === 'Open').length;
  const dispatchCount = state.incidents.filter(i => i.status === 'Dispatched').length;
  const escalatedCount = state.incidents.filter(i => i.status === 'Escalated').length;
  const resolvedCount = state.incidents.filter(i => i.status === 'Resolved').length;

  const incidentData = [
    { name: 'Open', count: openCount, fill: 'var(--accent-danger)' },
    { name: 'Dispatched', count: dispatchCount, fill: 'var(--accent-secondary)' },
    { name: 'Escalated', count: escalatedCount, fill: 'var(--accent-purple)' },
    { name: 'Resolved', count: resolvedCount, fill: 'var(--accent-primary)' }
  ];

  // 3. Concession queues data mapping
  const concessionData = [
    { name: 'Sect 102 (Tacos)', Wait: state.foodQueueTimes.section102, Target: 5 },
    { name: 'Sect 118 (Burgers)', Wait: state.foodQueueTimes.section118, Target: 5 },
    { name: 'Sect 205 (Hotdogs)', Wait: state.foodQueueTimes.section205, Target: 5 },
    { name: 'Sect 220 (Pretzels)', Wait: state.foodQueueTimes.section220, Target: 5 }
  ];

  return (
    <div className="dashboard-grid animate-fade-in" style={{ width: '100%' }}>
      
      {/* 1. Gate Congestion Analytics (Left Column) */}
      <div className="panel" style={{ gridColumn: 'span 6', display: 'flex', flexDirection: 'column', gap: '14px' }}>
        <div className="panel-title">
          <Users size={16} style={{ color: 'var(--accent-secondary)' }} />
          <span>Egress / Entry Gate Flow Analytics</span>
        </div>
        <div style={{ flex: 1, minHeight: '220px' }}>
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={gateData}>
              <defs>
                <linearGradient id="colorFlow" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="var(--accent-secondary)" stopOpacity={0.4}/>
                  <stop offset="95%" stopColor="var(--accent-secondary)" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <XAxis dataKey="name" stroke="var(--text-muted)" fontSize={10} tickLine={false} />
              <YAxis stroke="var(--text-muted)" fontSize={10} tickLine={false} />
              <Tooltip cursor={{ stroke: 'rgba(255,255,255,0.05)' }} />
              <Legend fontSize={10} />
              <Area name="People/Min" type="monotone" dataKey="Flow" stroke="var(--accent-secondary)" fillOpacity={1} fill="url(#colorFlow)" />
              <Area name="Capacity Limit" type="monotone" dataKey="Capacity" stroke="var(--accent-danger)" strokeDasharray="3,3" fill="none" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* 2. Concession Wait Times (Right Column) */}
      <div className="panel" style={{ gridColumn: 'span 6', display: 'flex', flexDirection: 'column', gap: '14px' }}>
        <div className="panel-title">
          <Activity size={16} style={{ color: 'var(--accent-primary)' }} />
          <span>Concession Queue Wait Times</span>
        </div>
        <div style={{ flex: 1, minHeight: '220px' }}>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={concessionData}>
              <XAxis dataKey="name" stroke="var(--text-muted)" fontSize={10} tickLine={false} />
              <YAxis stroke="var(--text-muted)" fontSize={10} tickLine={false} />
              <Tooltip cursor={{ fill: 'rgba(255,255,255,0.02)' }} />
              <Legend fontSize={10} />
              <Bar name="Wait Time (Mins)" dataKey="Wait" fill="var(--accent-primary)" radius={[4, 4, 0, 0]} />
              <Bar name="KPI Target (Mins)" dataKey="Target" fill="var(--accent-secondary)" strokeDasharray="4,4" fillOpacity={0.2} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* 3. Incidents Audit Stream (Left Column) */}
      <div className="panel" style={{ gridColumn: 'span 6', display: 'flex', flexDirection: 'column', gap: '14px' }}>
        <div className="panel-title">
          <ShieldAlert size={16} style={{ color: 'var(--accent-danger)' }} />
          <span>Operations Incident Status Logs</span>
        </div>
        <div style={{ flex: 1, minHeight: '220px' }}>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={incidentData} layout="vertical">
              <XAxis type="number" stroke="var(--text-muted)" fontSize={10} tickLine={false} />
              <YAxis dataKey="name" type="category" stroke="var(--text-muted)" fontSize={10} tickLine={false} />
              <Tooltip cursor={{ fill: 'rgba(255,255,255,0.02)' }} />
              <Bar dataKey="count" radius={[0, 4, 4, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* 4. Eco Grid Load Efficiency (Right Column) */}
      <div className="panel" style={{ gridColumn: 'span 6', display: 'flex', flexDirection: 'column', gap: '14px' }}>
        <div className="panel-title">
          <Leaf size={16} style={{ color: 'var(--accent-primary)' }} />
          <span>Micro-Grid Load Efficiency</span>
        </div>
        <div style={{ flex: 1, minHeight: '220px' }}>
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={[
              { time: '18:00', Grid: 1400, Solar: 600 },
              { time: '19:00', Grid: 1600, Solar: 550 },
              { time: '20:00', Grid: 1900, Solar: 400 },
              { time: '21:00', Grid: state.sustainability.energyUsageKwh, Solar: state.sustainability.solarGenerationKwh }
            ]}>
              <XAxis dataKey="time" stroke="var(--text-muted)" fontSize={10} tickLine={false} />
              <YAxis stroke="var(--text-muted)" fontSize={10} tickLine={false} />
              <Tooltip />
              <Legend fontSize={10} />
              <Line type="monotone" dataKey="Grid" stroke="var(--accent-secondary)" strokeWidth={2} />
              <Line type="monotone" dataKey="Solar" stroke="var(--accent-primary)" strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

    </div>
  );
};
export default AnalyticsHub;
