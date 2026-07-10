'use client';

import React from 'react';
import { useStadium } from '../../contexts/StadiumContext';
import { cn } from '../../utils/cn';
import { Sidebar } from './Sidebar';
import { Header } from './Header';
import { StatusAlerts } from './StatusAlerts';

// Module Component Imports
import { CommandCenter } from '../../components/CommandCenter';
import { DecisionEngine } from '../../components/DecisionEngine';
import { Assistants } from '../../components/Assistants';
import { IncidentCenter } from '../../components/IncidentCenter';
import { TransportIntelligence } from '../../components/TransportIntelligence';
import { MedicalOperations } from '../../components/MedicalOperations';
import { VolunteerManagement } from '../../components/VolunteerManagement';
import { SustainabilityTracker } from '../../components/SustainabilityTracker';
import { StadiumMap } from '../../components/StadiumMap';
import { AnalyticsHub } from '../../components/AnalyticsHub';

export const AccessibleLayout = () => {
  const { accessibility, activeTab } = useStadium();

  const renderActiveModule = () => {
    switch (activeTab) {
      case 'dashboard':
        return <CommandCenter />;
      case 'decision':
        return <DecisionEngine />;
      case 'assistants':
        return <Assistants />;
      case 'incidents':
        return <IncidentCenter />;
      case 'transport':
        return <TransportIntelligence />;
      case 'medical':
        return <MedicalOperations />;
      case 'volunteers':
        return <VolunteerManagement />;
      case 'sustainability':
        return <SustainabilityTracker />;
      case 'map':
        return <StadiumMap />;
      case 'analytics':
        return <AnalyticsHub />;
      default:
        return <CommandCenter />;
    }
  };

  return (
    <div
      className={cn('app-container', {
        'high-contrast': accessibility.highContrast,
        'text-large': accessibility.textSize === 'large',
        'text-small': accessibility.textSize === 'small'
      })}
      style={{
        display: 'flex',
        height: '100vh',
        width: '100vw',
        overflow: 'hidden',
        background: 'var(--bg-color)',
        color: 'var(--text-primary)'
      }}
    >
      {/* Sidebar Navigation */}
      <Sidebar />

      {/* Main Panel */}
      <main
        className="main-content"
        style={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          height: '100%',
          overflow: 'hidden'
        }}
      >
        {/* Top Control Bar */}
        <Header />

        {/* Dynamic Tab Body */}
        <div
          style={{
            flex: 1,
            overflowY: 'auto',
            position: 'relative',
            background: 'radial-gradient(ellipse at top, rgba(41, 121, 255, 0.05), transparent)'
          }}
        >
          {renderActiveModule()}
        </div>

        {/* Global Toast Alert Overlay */}
        <StatusAlerts />
      </main>
    </div>
  );
};
export default AccessibleLayout;
