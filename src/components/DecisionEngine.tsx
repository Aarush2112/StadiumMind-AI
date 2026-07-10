'use client';

import React, { useState } from 'react';
import { useStadium } from '../contexts/StadiumContext';
import { cn } from '../utils/cn';
import { exportAnalysisToPDF } from '../services/pdf';
import {
  Brain,
  Download,
  AlertTriangle,
  Play,
  CheckCircle,
  Clock,
  Sparkles,
  Info,
  Layers,
  CheckSquare
} from 'lucide-react';

export const DecisionEngine = () => {
  const { runScenarioAnalysis, activeAnalysis, isAnalyzing, clearAnalysis, state } = useStadium();
  const [selectedPreset, setSelectedPreset] = useState<number | null>(null);
  const [customScenarioName, setCustomScenarioName] = useState('');
  const [customDescription, setCustomDescription] = useState('');

  const presets = [
    {
      name: 'Plaza Lightning Strike Hazard',
      desc: 'Thunderstorm warning with lightning detected within 3 miles of external plazas. 15,000 fans currently milling outside Gates A & B.'
    },
    {
      name: 'Transit Network Egress Failure',
      desc: 'Metro Line 1 experiences power rail shutdown during egress, trapping 20,000 exiting fans at the main east platforms.'
    },
    {
      name: 'West Stand Electrical Transformer Outage',
      desc: 'transformer breaker trip cuts auxiliary power to West Concourse gate turnstiles, ticket validators, and concession lights.'
    },
    {
      name: 'Water Main Pipe Rupture',
      desc: 'Pipeline pressure drops in the South Stadium wing. Outage affects all restrooms and kitchens, posing sanitation safety hazard.'
    }
  ];

  const handleSelectPreset = (idx: number) => {
    setSelectedPreset(idx);
    setCustomScenarioName(presets[idx].name);
    setCustomDescription(presets[idx].desc);
  };

  const handleRunAnalysis = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customScenarioName.trim() || !customDescription.trim()) return;
    await runScenarioAnalysis(customScenarioName, customDescription);
  };

  const handleExportPDF = () => {
    if (activeAnalysis) {
      exportAnalysisToPDF(activeAnalysis);
    }
  };

  return (
    <div className="dashboard-grid animate-fade-in" style={{ width: '100%' }}>
      
      {/* Left Column: Preset selection & input console */}
      <div className="panel" style={{ gridColumn: 'span 5', display: 'flex', flexDirection: 'column', gap: '20px' }}>
        <div className="panel-title">
          <Brain size={16} style={{ color: 'var(--accent-secondary)' }} />
          <span>Operations Scenario Console</span>
        </div>

        {/* Presets List */}
        <div>
          <label className="form-label" style={{ marginBottom: '8px', display: 'block' }}>Emergency Preset Profiles</label>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {presets.map((preset, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => handleSelectPreset(idx)}
                className={cn('btn btn-secondary', selectedPreset === idx ? 'pulse-border-active' : '')}
                style={{
                  justifyContent: 'flex-start',
                  textAlign: 'left',
                  fontSize: '0.82rem',
                  padding: '10px 14px',
                  borderColor: selectedPreset === idx ? 'var(--accent-secondary)' : 'var(--panel-border)',
                  background: selectedPreset === idx ? 'rgba(41, 121, 255, 0.05)' : 'transparent',
                  color: selectedPreset === idx ? 'var(--text-primary)' : 'var(--text-secondary)'
                }}
              >
                <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                  <span style={{ fontWeight: '600' }}>{preset.name}</span>
                  <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: '300px' }}>
                    {preset.desc}
                  </span>
                </div>
              </button>
            ))}
          </div>
        </div>

        <form onSubmit={handleRunAnalysis} style={{ display: 'flex', flexDirection: 'column', gap: '16px', borderTop: '1px solid rgba(255,255,255,0.06)', paddingTop: '16px' }}>
          
          <div className="form-group">
            <label className="form-label" htmlFor="scenario-name">Scenario Subject / Incident Title</label>
            <input
              id="scenario-name"
              type="text"
              className="form-input"
              value={customScenarioName}
              onChange={(e) => {
                setCustomScenarioName(e.target.value);
                setSelectedPreset(null);
              }}
              placeholder="e.g. Chemical Leak in Zone 4"
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="scenario-desc">Detailed Scenario & Field Telemetry</label>
            <textarea
              id="scenario-desc"
              className="form-textarea"
              rows={4}
              value={customDescription}
              onChange={(e) => {
                setCustomDescription(e.target.value);
                setSelectedPreset(null);
              }}
              placeholder="Provide exact coordinates, estimated crowd impact, affected systems, and weather context..."
              required
            />
          </div>

          <button
            type="submit"
            disabled={isAnalyzing || !customScenarioName.trim() || !customDescription.trim()}
            className="btn btn-primary"
            style={{ width: '100%', height: '44px', fontWeight: 'bold' }}
          >
            {isAnalyzing ? (
              <>
                <span className="blink-alert" style={{ marginRight: '8px', display: 'inline-block', width: '8px', height: '8px', borderRadius: '50%', background: 'white' }}></span>
                AI REASONING ACTIVE...
              </>
            ) : (
              <>
                <Play size={16} />
                EXECUTE AI ANALYSIS
              </>
            )}
          </button>
        </form>
      </div>

      {/* Right Column: AI Analysis Result Display */}
      <div className="panel" style={{ gridColumn: 'span 7', display: 'flex', flexDirection: 'column', minHeight: '600px' }}>
        
        {isAnalyzing ? (
          /* Loading Skeleton */
          <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', flex: 1, gap: '20px', color: 'var(--text-muted)' }}>
            <div style={{ border: '4px solid rgba(255,255,255,0.05)', borderTop: '4px solid var(--accent-secondary)', borderRadius: '50%', width: '48px', height: '48px', animation: 'spin 1s linear infinite' }}></div>
            <div style={{ textAlign: 'center', display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <p style={{ fontWeight: '600', color: 'var(--text-primary)', fontFamily: 'var(--font-mono)' }}>GENERATING MULTI-AGENT THREAT CORRELATION...</p>
              <p style={{ fontSize: '0.78rem' }}>Evaluating structural stadium zones, volunteer standby lists, and local city hospital capacity...</p>
            </div>
            <style>{`
              @keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }
            `}</style>
          </div>
        ) : activeAnalysis ? (
          /* Analysis Result Render */
          <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '20px', height: '100%' }}>
            
            {/* Title / Action Header */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', borderBottom: '1px solid rgba(255,255,255,0.08)', paddingBottom: '16px' }}>
              <div>
                <span className={cn('status-badge', activeAnalysis.priority === 'Critical' || activeAnalysis.priority === 'High' ? 'badge-critical' : 'badge-low')} style={{ marginBottom: '8px' }}>
                  {activeAnalysis.priority} Threat Level
                </span>
                <h2 style={{ fontSize: '1.25rem', fontWeight: 'bold' }}>{activeAnalysis.scenarioName}</h2>
              </div>
              <div style={{ display: 'flex', gap: '8px' }}>
                <button onClick={handleExportPDF} className="btn btn-success" style={{ fontSize: '0.8rem', padding: '8px 12px' }}>
                  <Download size={14} />
                  Export PDF
                </button>
                <button onClick={clearAnalysis} className="btn btn-secondary" style={{ fontSize: '0.8rem', padding: '8px 12px' }}>
                  Clear
                </button>
              </div>
            </div>

            {/* Results Grid Scrollable */}
            <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '20px', paddingRight: '4px' }}>
              
              {/* Summary and Risk Grid */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                <div style={{ background: 'rgba(255,255,255,0.02)', padding: '14px', borderRadius: '10px', border: '1px solid var(--panel-border)' }}>
                  <h4 style={{ fontSize: '0.8rem', textTransform: 'uppercase', color: 'var(--text-secondary)', marginBottom: '6px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <Info size={12} /> Situation Summary
                  </h4>
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-primary)', lineHeight: '1.4' }}>{activeAnalysis.situationSummary}</p>
                </div>
                <div style={{ background: 'rgba(255,255,255,0.02)', padding: '14px', borderRadius: '10px', border: '1px solid var(--panel-border)' }}>
                  <h4 style={{ fontSize: '0.8rem', textTransform: 'uppercase', color: 'var(--text-secondary)', marginBottom: '6px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <AlertTriangle size={12} style={{ color: 'var(--accent-danger)' }} /> Risk Assessment
                  </h4>
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-primary)', lineHeight: '1.4' }}>{activeAnalysis.riskAssessment}</p>
                </div>
              </div>

              {/* Confidence and Impact */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '16px' }}>
                <div style={{ background: 'rgba(255,255,255,0.02)', padding: '14px', borderRadius: '10px', border: '1px solid var(--panel-border)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center' }}>
                  <span style={{ fontSize: '2.5rem', fontWeight: '800', color: 'var(--accent-primary)', fontFamily: 'var(--font-mono)' }}>{activeAnalysis.confidence}%</span>
                  <span style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--text-muted)', fontWeight: 'bold' }}>AI Confidence Level</span>
                </div>
                <div style={{ background: 'rgba(255,255,255,0.02)', padding: '14px', borderRadius: '10px', border: '1px solid var(--panel-border)' }}>
                  <h4 style={{ fontSize: '0.8rem', textTransform: 'uppercase', color: 'var(--text-secondary)', marginBottom: '6px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <Sparkles size={12} style={{ color: 'var(--accent-warning)' }} /> Expected Impact
                  </h4>
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-primary)', lineHeight: '1.4' }}>{activeAnalysis.expectedImpact}</p>
                </div>
              </div>

              {/* Recommendations */}
              <div>
                <h4 style={{ fontSize: '0.85rem', textTransform: 'uppercase', color: 'var(--text-secondary)', marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <CheckSquare size={14} style={{ color: 'var(--accent-primary)' }} /> AI Recommended Action Protocols
                </h4>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {activeAnalysis.recommendations.map((rec, idx) => (
                    <div key={idx} style={{ display: 'flex', gap: '8px', fontSize: '0.85rem', background: 'rgba(0,230,118,0.02)', border: '1px solid rgba(0,230,118,0.1)', padding: '10px 14px', borderRadius: '8px', color: 'var(--text-primary)' }}>
                      <span style={{ color: 'var(--accent-primary)', fontWeight: 'bold' }}>{idx + 1}.</span>
                      <span>{rec}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Timeline */}
              <div>
                <h4 style={{ fontSize: '0.85rem', textTransform: 'uppercase', color: 'var(--text-secondary)', marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <Clock size={14} style={{ color: 'var(--accent-secondary)' }} /> Stabilization Timeline
                </h4>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  {activeAnalysis.timeline.map((step, idx) => (
                    <div key={idx} style={{ display: 'flex', gap: '12px', fontSize: '0.82rem', padding: '6px 0', borderBottom: idx < activeAnalysis.timeline.length - 1 ? '1px solid rgba(255,255,255,0.03)' : 'none' }}>
                      <span style={{ fontFamily: 'var(--font-mono)', color: 'var(--accent-secondary)', fontWeight: 'bold', minWidth: '50px' }}>
                        {step.split(':')[0]}
                      </span>
                      <span style={{ color: 'var(--text-secondary)' }}>
                        {step.split(':').slice(1).join(':').trim()}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Alternative Actions */}
              <div>
                <h4 style={{ fontSize: '0.85rem', textTransform: 'uppercase', color: 'var(--text-secondary)', marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <Layers size={14} style={{ color: 'var(--accent-purple)' }} /> Alternative Reasoning Paths
                </h4>
                <ul style={{ listStyleType: 'none', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  {activeAnalysis.alternativeActions.map((alt, idx) => (
                    <li key={idx} style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', paddingLeft: '12px', position: 'relative' }}>
                      <span style={{ position: 'absolute', left: 0, color: 'var(--accent-purple)' }}>•</span>
                      {alt}
                    </li>
                  ))}
                </ul>
              </div>

              {/* Reasoning */}
              <div style={{ background: 'rgba(255,255,255,0.01)', padding: '14px', borderRadius: '10px', border: '1px dashed var(--panel-border)', marginBottom: '10px' }}>
                <h4 style={{ fontSize: '0.8rem', textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: '4px' }}>Technical Model Reasoning</h4>
                <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontStyle: 'italic', lineHeight: '1.4' }}>{activeAnalysis.reasoning}</p>
              </div>

            </div>

          </div>
        ) : (
          /* Empty State */
          <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', flex: 1, gap: '12px', color: 'var(--text-muted)' }}>
            <Brain size={48} style={{ color: 'var(--panel-border-hover)' }} />
            <div style={{ textAlign: 'center' }}>
              <p style={{ fontWeight: '500', color: 'var(--text-primary)' }}>AI Analyst Standby</p>
              <p style={{ fontSize: '0.8rem', maxWidth: '300px', margin: '4px auto 0' }}>Select a preset or type a custom scenario on the left, then trigger analysis to execute World Cup operational reasoning.</p>
            </div>
          </div>
        )}
      </div>

    </div>
  );
};
export default DecisionEngine;
