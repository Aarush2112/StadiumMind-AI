'use client';

import React from 'react';
import { useStadium } from '../../contexts/StadiumContext';
import { cn } from '../../utils/cn';
import {
  LayoutDashboard,
  Cpu,
  MessageSquare,
  ShieldAlert,
  Bus,
  HeartPulse,
  Users,
  Leaf,
  Map,
  BarChart3
} from 'lucide-react';

interface SidebarProps {
  className?: string;
}

export const Sidebar = ({ className }: SidebarProps) => {
  const { activeTab, setActiveTab, state } = useStadium();

  const activeIncidents = state.incidents.filter(i => i.status !== 'Resolved').length;
  const activeAlerts = state.alerts.filter(a => !a.acknowledged).length;

  const navItems = [
    { id: 'dashboard', name: 'Command Center', icon: LayoutDashboard },
    { id: 'decision', name: 'AI Decision Engine', icon: Cpu },
    { id: 'assistants', name: 'AI Assistants', icon: MessageSquare },
    { id: 'incidents', name: 'Incident Center', icon: ShieldAlert, badge: activeIncidents, badgeColor: 'badge-high' },
    { id: 'transport', name: 'Transport Intel', icon: Bus },
    { id: 'medical', name: 'Medical Ops', icon: HeartPulse },
    { id: 'volunteers', name: 'Volunteers', icon: Users },
    { id: 'sustainability', name: 'Sustainability', icon: Leaf },
    { id: 'map', name: 'Stadium Navigation', icon: Map },
    { id: 'analytics', name: 'Analytics', icon: BarChart3 }
  ];

  return (
    <aside className={cn('sidebar panel', className)} style={{ height: '100%', borderRadius: '0', display: 'flex', flexDirection: 'column', borderTop: 'none', borderBottom: 'none', borderLeft: 'none', width: 'var(--sidebar-width)' }}>
      <div className="sidebar-logo" style={{ paddingBottom: '20px', borderBottom: '1px solid rgba(255, 255, 255, 0.08)', marginBottom: '20px' }}>
        <h2 style={{ fontSize: '1.25rem', fontFamily: 'var(--font-mono)', fontWeight: '800', background: 'linear-gradient(135deg, #2979ff, #00e676)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span>⚽</span> STADIUMMIND AI
        </h2>
        <span style={{ fontSize: '0.65rem', textTransform: 'uppercase', letterSpacing: '0.15em', color: 'var(--text-muted)' }}>
          FIFA World Cup 2026 OS
        </span>
      </div>

      <nav style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '4px' }}>
        {navItems.map(item => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;

          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={cn('btn', {
                'btn-primary': isActive,
                'btn-secondary': !isActive
              })}
              style={{
                width: '100%',
                justifyContent: 'flex-start',
                padding: '12px 16px',
                border: 'none',
                background: isActive ? 'linear-gradient(135deg, var(--accent-secondary), rgba(41, 121, 255, 0.6))' : 'transparent',
                color: isActive ? '#ffffff' : 'var(--text-secondary)',
                boxShadow: 'none',
                fontSize: '0.92rem'
              }}
              aria-current={isActive ? 'page' : undefined}
            >
              <Icon size={18} style={{ color: isActive ? 'white' : 'inherit' }} />
              <span style={{ marginLeft: '10px', flex: 1, textAlign: 'left' }}>{item.name}</span>
              {item.badge !== undefined && item.badge > 0 && (
                <span className={cn('status-badge', item.badgeColor || 'badge-blue')} style={{ fontSize: '0.7rem', padding: '2px 6px' }}>
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      <div style={{ marginTop: 'auto', borderTop: '1px solid rgba(255, 255, 255, 0.08)', paddingTop: '20px', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
        <p>FIFA WC 2026 Host Venue</p>
        <p style={{ fontFamily: 'var(--font-mono)', marginTop: '2px', color: 'var(--accent-primary)' }}>SECURE NETWORK ONLINE</p>
      </div>
    </aside>
  );
};
