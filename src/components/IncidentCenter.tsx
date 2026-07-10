'use client';

import React, { useState } from 'react';
import { useStadium } from '../contexts/StadiumContext';
import { cn } from '../utils/cn';
import { exportIncidentToPDF } from '../services/pdf';
import {
  ShieldAlert,
  ShieldCheck,
  UserCheck,
  Zap,
  TrendingUp,
  Download,
  AlertTriangle,
  Clock,
  Navigation,
  CheckCircle2,
  Users
} from 'lucide-react';

export const IncidentCenter = () => {
  const { state, deployVolunteer, deployMedical, resolveIncident, escalateIncident } = useStadium();
  const [activeDeploymentId, setActiveDeploymentId] = useState<string | null>(null);

  const activeIncidents = state.incidents.filter(i => i.status !== 'Resolved');
  const resolvedIncidents = state.incidents.filter(i => i.status === 'Resolved');

  const getSeverityBadge = (level: string) => {
    switch (level) {
      case 'Low': return <span className="status-badge badge-low">Low</span>;
      case 'Medium': return <span className="status-badge badge-medium">Medium</span>;
      case 'High': return <span className="status-badge badge-high">High</span>;
      case 'Critical': return <span className="status-badge badge-critical">Critical</span>;
      default: return <span className="status-badge badge-blue">{level}</span>;
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'Open': return <span className="status-badge badge-high" style={{ background: 'rgba(255,23,68,0.02)' }}>Open</span>;
      case 'Dispatched': return <span className="status-badge badge-blue">Dispatched</span>;
      case 'Escalated': return <span className="status-badge badge-critical">Escalated</span>;
      case 'Resolved': return <span className="status-badge badge-low">Resolved</span>;
      default: return <span className="status-badge badge-secondary">{status}</span>;
    }
  };

  return (
    <div className="dashboard-grid animate-fade-in" style={{ width: '100%' }}>
      
      {/* 1. Active Incidents Column */}
      <div className="panel" style={{ gridColumn: 'span 8', display: 'flex', flexDirection: 'column', gap: '20px', minHeight: '600px' }}>
        <div className="panel-title" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <ShieldAlert size={18} style={{ color: 'var(--accent-danger)' }} />
            <span>Active Operations Incidents ({activeIncidents.length})</span>
          </div>
          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Real-time updates active</span>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', overflowY: 'auto', flex: 1 }}>
          {activeIncidents.length === 0 ? (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', flex: 1, color: 'var(--text-muted)', gap: '12px' }}>
              <ShieldCheck size={48} style={{ color: 'var(--accent-primary)' }} />
              <div style={{ textAlign: 'center' }}>
                <p style={{ fontWeight: '600', color: 'var(--text-primary)' }}>No Active Incidents</p>
                <p style={{ fontSize: '0.8rem' }}>The stadium is operating within normal parameters.</p>
              </div>
            </div>
          ) : (
            activeIncidents.map(inc => {
              const isDeploymentOpen = activeDeploymentId === inc.id;
              const isMedical = inc.type === 'Heat Exhaustion' || inc.type.toLowerCase().includes('medical') || inc.type.toLowerCase().includes('injury');

              return (
                <div
                  key={inc.id}
                  style={{
                    padding: '16px',
                    borderRadius: '12px',
                    background: 'rgba(255, 255, 255, 0.02)',
                    border: `1px solid ${inc.severity === 'Critical' ? 'var(--accent-danger)' : 'var(--panel-border)'}`,
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '12px'
                  }}
                >
                  {/* Header Row */}
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', borderBottom: '1px solid rgba(255,255,255,0.04)', paddingBottom: '10px' }}>
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                        <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 'bold', fontSize: '0.95rem', color: 'var(--text-primary)' }}>{inc.id}</span>
                        <span style={{ fontSize: '0.9rem', fontWeight: '600', color: 'var(--text-primary)' }}>{inc.type}</span>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                        <Navigation size={12} />
                        <span>{inc.location.label}</span>
                        <span>•</span>
                        <Clock size={12} />
                        <span>{new Date(inc.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                      </div>
                    </div>
                    <div style={{ display: 'flex', gap: '6px' }}>
                      {getSeverityBadge(inc.severity)}
                      {getStatusBadge(inc.status)}
                    </div>
                  </div>

                  {/* Summary Box */}
                  <div>
                    <h4 style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--text-secondary)', marginBottom: '4px' }}>AI Incident Summary</h4>
                    <p style={{ fontSize: '0.85rem', color: 'var(--text-primary)', lineHeight: '1.4' }}>{inc.aiSummary}</p>
                  </div>

                  {/* Suggested Actions */}
                  <div style={{ background: 'rgba(41, 121, 255, 0.04)', border: '1px solid rgba(41, 121, 255, 0.1)', padding: '10px 12px', borderRadius: '8px' }}>
                    <h4 style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--accent-secondary)', marginBottom: '4px', fontWeight: 'bold' }}>AI Suggested Action Protocol</h4>
                    <p style={{ fontSize: '0.82rem', color: 'var(--text-primary)' }}>{inc.suggestedAction}</p>
                  </div>

                  {/* Audit History Log */}
                  <div>
                    <h4 style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: '4px' }}>Deployment Log</h4>
                    <ul style={{ listStyleType: 'none', display: 'flex', flexDirection: 'column', gap: '4px' }}>
                      {inc.responseHistory.map((log, idx) => (
                        <li key={idx} style={{ fontSize: '0.78rem', color: 'var(--text-muted)', paddingLeft: '10px', position: 'relative' }}>
                          <span style={{ position: 'absolute', left: 0, color: 'var(--text-muted)' }}>•</span>
                          {log}
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Dynamic Deployment Dialog */}
                  {isDeploymentOpen && (
                    <div
                      style={{
                        background: 'rgba(0,0,0,0.3)',
                        border: '1px solid var(--panel-border)',
                        padding: '12px',
                        borderRadius: '8px',
                        marginTop: '8px',
                        animation: 'fadeIn 0.2s ease-out'
                      }}
                    >
                      <h4 style={{ fontSize: '0.8rem', fontWeight: 'bold', marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <Users size={14} style={{ color: 'var(--accent-secondary)' }} />
                        Select Standby Responders to Deploy:
                      </h4>

                      {/* Display available Voluteers or Medics */}
                      {isMedical ? (
                        /* Medical Responders */
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                          {state.medicalResponders.filter(m => m.status === 'Ready').length === 0 ? (
                            <p style={{ fontSize: '0.78rem', color: 'var(--accent-danger)' }}>No paramedic units currently on standby. Reallocate active responders or escalate.</p>
                          ) : (
                            state.medicalResponders.filter(m => m.status === 'Ready').map(med => (
                              <div key={med.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.8rem', background: 'rgba(255,255,255,0.02)', padding: '6px 10px', borderRadius: '6px' }}>
                                <span>{med.name} ({med.role}) - {med.location.label}</span>
                                <button
                                  onClick={() => {
                                    deployMedical(med.id, inc.id);
                                    setActiveDeploymentId(null);
                                  }}
                                  className="btn btn-primary"
                                  style={{ fontSize: '0.72rem', padding: '4px 8px', height: '26px' }}
                                >
                                  Deploy Unit
                                </button>
                              </div>
                            ))
                          )}
                        </div>
                      ) : (
                        /* Volunteer Crowd Responders */
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                          {state.volunteers.filter(v => v.status === 'Available').length === 0 ? (
                            <p style={{ fontSize: '0.78rem', color: 'var(--accent-danger)' }}>All volunteers currently deployed. Stand by for task completion.</p>
                          ) : (
                            state.volunteers.filter(v => v.status === 'Available').map(vol => (
                              <div key={vol.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.8rem', background: 'rgba(255,255,255,0.02)', padding: '6px 10px', borderRadius: '6px' }}>
                                <span>{vol.name} ({vol.role}) - {vol.location.label}</span>
                                <button
                                  onClick={() => {
                                    deployVolunteer(vol.id, inc.id);
                                    setActiveDeploymentId(null);
                                  }}
                                  className="btn btn-primary"
                                  style={{ fontSize: '0.72rem', padding: '4px 8px', height: '26px' }}
                                >
                                  Deploy Volunteer
                                </button>
                              </div>
                            ))
                          )}
                        </div>
                      )}
                    </div>
                  )}

                  {/* Actions Row */}
                  <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px', borderTop: '1px solid rgba(255,255,255,0.04)', paddingTop: '12px', marginTop: '4px' }}>
                    <button
                      onClick={() => exportIncidentToPDF(inc)}
                      className="btn btn-secondary"
                      style={{ fontSize: '0.8rem', padding: '6px 12px', height: '32px' }}
                      title="Download Log PDF"
                    >
                      <Download size={14} />
                      Export
                    </button>

                    {inc.status === 'Open' && (
                      <button
                        onClick={() => setActiveDeploymentId(isDeploymentOpen ? null : inc.id)}
                        className="btn btn-primary"
                        style={{ fontSize: '0.8rem', padding: '6px 12px', height: '32px' }}
                      >
                        <UserCheck size={14} />
                        {isDeploymentOpen ? 'Cancel' : 'Deploy Responder'}
                      </button>
                    )}

                    {inc.status !== 'Resolved' && (
                      <>
                        {inc.status !== 'Escalated' && (
                          <button
                            onClick={() => escalateIncident(inc.id)}
                            className="btn btn-secondary"
                            style={{ fontSize: '0.8rem', padding: '6px 12px', height: '32px', borderColor: 'var(--accent-danger)', color: 'var(--accent-danger)' }}
                          >
                            <AlertTriangle size={14} />
                            Escalate
                          </button>
                        )}
                        <button
                          onClick={() => resolveIncident(inc.id)}
                          className="btn btn-success"
                          style={{ fontSize: '0.8rem', padding: '6px 12px', height: '32px' }}
                        >
                          <CheckCircle2 size={14} />
                          Resolve
                        </button>
                      </>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* 2. Resolved Historical Log (Right Column) */}
      <div className="panel" style={{ gridColumn: 'span 4', display: 'flex', flexDirection: 'column', maxHeight: '680px', overflow: 'hidden' }}>
        <div className="panel-title">
          <ShieldCheck size={16} style={{ color: 'var(--accent-primary)' }} />
          <span>Resolution History Log ({resolvedIncidents.length})</span>
        </div>
        <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {resolvedIncidents.length === 0 ? (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', color: 'var(--text-muted)' }}>
              <p style={{ fontSize: '0.8rem' }}>No historical logs resolved in this shift.</p>
            </div>
          ) : (
            resolvedIncidents.map(inc => (
              <div
                key={inc.id}
                style={{
                  padding: '10px 12px',
                  borderRadius: '8px',
                  background: 'rgba(255,255,255,0.01)',
                  border: '1px solid var(--panel-border)',
                  opacity: 0.75
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
                  <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 'bold', fontSize: '0.8rem' }}>{inc.id}</span>
                  {getStatusBadge(inc.status)}
                </div>
                <p style={{ fontSize: '0.82rem', fontWeight: '500', color: 'var(--text-primary)' }}>{inc.type}</p>
                <p style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>Location: {inc.location.label}</p>
                <button
                  onClick={() => exportIncidentToPDF(inc)}
                  style={{ background: 'none', border: 'none', color: 'var(--accent-secondary)', fontSize: '0.75rem', marginTop: '6px', cursor: 'pointer', padding: 0 }}
                >
                  Download Report PDF
                </button>
              </div>
            ))
          )}
        </div>
      </div>

    </div>
  );
};
export default IncidentCenter;
