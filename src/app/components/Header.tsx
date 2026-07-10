'use client';

import React, { useState, useEffect } from 'react';
import { useStadium } from '../../contexts/StadiumContext';
import { cn } from '../../utils/cn';
import {
  Volume2,
  VolumeX,
  Eye,
  Type,
  Sparkles,
  Clock,
  Activity,
  Users
} from 'lucide-react';

export const Header = () => {
  const { state, accessibility, updateAccessibility, activeTab } = useStadium();
  const [timeStr, setTimeStr] = useState('');

  // Clock simulation matching WC 2026 local time
  useEffect(() => {
    const updateTime = () => {
      const date = new Date();
      // Fast forward the year to 2026 to match stadium simulation context
      date.setFullYear(2026);
      setTimeStr(date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }));
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  const activeIncidents = state.incidents.filter(i => i.status !== 'Resolved');
  const criticalCount = activeIncidents.filter(i => i.severity === 'Critical' || i.severity === 'High').length;
  
  const attendancePercent = ((state.attendance / state.maxCapacity) * 100).toFixed(1);

  const getTabTitle = () => {
    switch (activeTab) {
      case 'dashboard': return 'Operations Command Center';
      case 'decision': return 'AI Decision Console';
      case 'assistants': return 'AI Assistants Command';
      case 'incidents': return 'Incident Management System';
      case 'transport': return 'Transit Intelligence Board';
      case 'medical': return 'Emergency Medical Operations';
      case 'volunteers': return 'Volunteer Dispatch Command';
      case 'sustainability': return 'Eco & Sustainability Hub';
      case 'map': return 'Interactive Stadium Navigation';
      case 'analytics': return 'Telemetry & Analytics';
      default: return 'StadiumMind AI';
    }
  };

  return (
    <header className="panel" style={{ height: 'var(--header-height)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderRadius: '0', borderTop: 'none', borderLeft: 'none', borderRight: 'none', padding: '0 24px', background: 'var(--panel-bg)', zIndex: 10 }}>
      <div>
        <h1 style={{ fontSize: '1.25rem', fontWeight: '700', letterSpacing: '-0.02em', display: 'flex', alignItems: 'center', gap: '8px' }}>
          {getTabTitle()}
        </h1>
      </div>

      {/* Metrics Center */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
        <div className="status-badge badge-blue" style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.8rem', padding: '6px 12px' }} title="Current Live Attendance">
          <Users size={14} />
          <span>{state.attendance.toLocaleString()} / {state.maxCapacity.toLocaleString()} ({attendancePercent}%)</span>
        </div>

        <div className={cn('status-badge', criticalCount > 0 ? 'badge-critical' : 'badge-low')} style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.8rem', padding: '6px 12px' }}>
          <Activity size={14} />
          <span>{criticalCount > 0 ? `${criticalCount} SEVERE ALERTS` : 'SYSTEMS STABLE'}</span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontFamily: 'var(--font-mono)', fontSize: '0.85rem', color: 'var(--text-secondary)', background: 'rgba(255,255,255,0.03)', border: '1px solid var(--panel-border)', borderRadius: '8px', padding: '5px 10px' }}>
          <Clock size={13} style={{ color: 'var(--accent-secondary)' }} />
          <span>{timeStr || '12:00:55'}</span>
        </div>
      </div>

      {/* Accessibility Panel */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }} aria-label="Accessibility Settings">
        
        {/* Text Size Scale Toggle */}
        <button
          onClick={() => updateAccessibility({
            textSize: accessibility.textSize === 'small' ? 'medium' : accessibility.textSize === 'medium' ? 'large' : 'small'
          })}
          className="btn btn-secondary"
          style={{ padding: '8px', minWidth: '40px' }}
          title={`Cycle Font Size (Current: ${accessibility.textSize})`}
          aria-label={`Cycle Font Size (Current: ${accessibility.textSize})`}
        >
          <Type size={16} />
          <span style={{ fontSize: '0.65rem', textTransform: 'uppercase', fontWeight: 'bold' }}>
            {accessibility.textSize === 'small' ? 'A-' : accessibility.textSize === 'medium' ? 'A' : 'A+'}
          </span>
        </button>

        {/* High Contrast Toggle */}
        <button
          onClick={() => updateAccessibility({ highContrast: !accessibility.highContrast })}
          className={cn('btn', accessibility.highContrast ? 'btn-primary' : 'btn-secondary')}
          style={{ padding: '8px', minWidth: '40px' }}
          title={accessibility.highContrast ? 'Disable High Contrast Mode' : 'Enable High Contrast Mode'}
          aria-label="High Contrast Mode Toggle"
        >
          <Eye size={16} />
        </button>

        {/* Voice Speech Assistant Toggle */}
        <button
          onClick={() => updateAccessibility({ voiceMode: !accessibility.voiceMode })}
          className={cn('btn', accessibility.voiceMode ? 'btn-primary' : 'btn-secondary')}
          style={{ padding: '8px', minWidth: '40px' }}
          title={accessibility.voiceMode ? 'Disable Voice Assistance' : 'Enable Voice Assistance'}
          aria-label="Voice Assistance Toggle"
        >
          {accessibility.voiceMode ? <Volume2 size={16} /> : <VolumeX size={16} />}
        </button>

        {/* Simple Language Mode Toggle */}
        <button
          onClick={() => updateAccessibility({ simpleLanguage: !accessibility.simpleLanguage })}
          className={cn('btn', accessibility.simpleLanguage ? 'btn-primary' : 'btn-secondary')}
          style={{ padding: '8px', minWidth: '40px' }}
          title={accessibility.simpleLanguage ? 'Disable Simple Language' : 'Enable Simple Language (AI Rephrasing)'}
          aria-label="Simple Language Toggle"
        >
          <Sparkles size={16} />
        </button>

      </div>
    </header>
  );
};
export default Header;
