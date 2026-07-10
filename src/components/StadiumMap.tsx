'use client';

import React, { useState } from 'react';
import { useStadium } from '../contexts/StadiumContext';
import { cn } from '../utils/cn';
import {
  Map,
  Layers,
  Flame,
  Users,
  Compass,
  Zap,
  Activity,
  AlertTriangle,
  Play,
  RotateCcw
} from 'lucide-react';

// 1. Define nodes & coordinates on a 100x100 responsive relative layout
interface MapNode {
  id: string;
  name: string;
  x: number;
  y: number;
  type: 'field' | 'stand' | 'concourse' | 'gate' | 'transit';
}

const STADIUM_NODES: MapNode[] = [
  { id: 'pitch', name: 'Field / Pitch Area', x: 50, y: 50, type: 'field' },
  { id: 'north_stand', name: 'North Grandstands', x: 50, y: 32, type: 'stand' },
  { id: 'east_stand', name: 'East Grandstands', x: 68, y: 50, type: 'stand' },
  { id: 'south_stand', name: 'South Grandstands', x: 50, y: 68, type: 'stand' },
  { id: 'west_stand', name: 'West Grandstands', x: 32, y: 50, type: 'stand' },
  { id: 'concourse_a', name: 'North-East Concourse', x: 68, y: 32, type: 'concourse' },
  { id: 'concourse_b', name: 'South-East Concourse', x: 68, y: 68, type: 'concourse' },
  { id: 'concourse_c', name: 'South-West Concourse', x: 32, y: 68, type: 'concourse' },
  { id: 'concourse_d', name: 'North-West Concourse', x: 32, y: 32, type: 'concourse' },
  { id: 'gate_a', name: 'Gate A (North Egress)', x: 50, y: 15, type: 'gate' },
  { id: 'gate_b', name: 'Gate B (East Egress)', x: 85, y: 50, type: 'gate' },
  { id: 'gate_c', name: 'Gate C (South Egress)', x: 50, y: 85, type: 'gate' },
  { id: 'gate_d', name: 'Gate D (West Egress)', x: 15, y: 50, type: 'gate' },
  { id: 'metro_station', name: 'Metro Egress Hub', x: 94, y: 50, type: 'transit' }
];

const STADIUM_EDGES = [
  { from: 'pitch', to: 'north_stand' },
  { from: 'pitch', to: 'east_stand' },
  { from: 'pitch', to: 'south_stand' },
  { from: 'pitch', to: 'west_stand' },
  
  { from: 'north_stand', to: 'concourse_a' },
  { from: 'north_stand', to: 'concourse_d' },
  { from: 'east_stand', to: 'concourse_a' },
  { from: 'east_stand', to: 'concourse_b' },
  { from: 'south_stand', to: 'concourse_b' },
  { from: 'south_stand', to: 'concourse_c' },
  { from: 'west_stand', to: 'concourse_c' },
  { from: 'west_stand', to: 'concourse_d' },
  
  { from: 'concourse_a', to: 'gate_a' },
  { from: 'concourse_a', to: 'gate_b' },
  { from: 'concourse_b', to: 'gate_b' },
  { from: 'concourse_b', to: 'gate_c' },
  { from: 'concourse_c', to: 'gate_c' },
  { from: 'concourse_c', to: 'gate_d' },
  { from: 'concourse_d', to: 'gate_d' },
  { from: 'concourse_d', to: 'gate_a' },
  
  { from: 'gate_b', to: 'metro_station' }
];

export const StadiumMap = () => {
  const { state } = useStadium();
  const [showDensity, setShowDensity] = useState(true);
  const [showResponders, setShowResponders] = useState(true);
  const [showIncidents, setShowIncidents] = useState(true);
  
  // Pathfinding State
  const [startNode, setStartNode] = useState('pitch');
  const [endNode, setEndNode] = useState('gate_a');
  const [computedPath, setComputedPath] = useState<string[]>([]);
  const [avoidCongestion, setAvoidCongestion] = useState(true);

  // Return standard visual coordinates of path nodes for rendering
  const getPathCoords = () => {
    return computedPath.map(nodeId => {
      const node = STADIUM_NODES.find(n => n.id === nodeId);
      return node ? { x: node.x, y: node.y } : { x: 0, y: 0 };
    });
  };

  // Dijkstra Pathfinder implementation
  const calculateRoute = () => {
    const distances: Record<string, number> = {};
    const previous: Record<string, string | null> = {};
    const unvisited = new Set(STADIUM_NODES.map(n => n.id));

    STADIUM_NODES.forEach(node => {
      distances[node.id] = Infinity;
      previous[node.id] = null;
    });
    distances[startNode] = 0;

    // Build adjacency list
    const adjList: Record<string, { to: string; weight: number }[]> = {};
    STADIUM_NODES.forEach(n => { adjList[n.id] = []; });
    
    STADIUM_EDGES.forEach(edge => {
      // Base weight = 1
      let weightFromTo = 1;
      let weightToFrom = 1;

      // Avoid high-density zones weighting check
      if (avoidCongestion) {
        // Look up crowd metrics for "to" node — gateFlowRates keys match gate IDs
        if (edge.to.includes('gate_a')) weightFromTo += ((state.gateFlowRates['Gate A'] ?? 0) / 500);
        if (edge.to.includes('gate_b')) weightFromTo += ((state.gateFlowRates['Gate B'] ?? 0) / 500);
        if (edge.to.includes('gate_c')) weightFromTo += ((state.gateFlowRates['Gate C'] ?? 0) / 500);
        if (edge.to.includes('gate_d')) weightFromTo += ((state.gateFlowRates['Gate D'] ?? 0) / 500);

        if (edge.from.includes('gate_a')) weightToFrom += ((state.gateFlowRates['Gate A'] ?? 0) / 500);
        if (edge.from.includes('gate_b')) weightToFrom += ((state.gateFlowRates['Gate B'] ?? 0) / 500);
        if (edge.from.includes('gate_c')) weightToFrom += ((state.gateFlowRates['Gate C'] ?? 0) / 500);
        if (edge.from.includes('gate_d')) weightToFrom += ((state.gateFlowRates['Gate D'] ?? 0) / 500);
      }

      adjList[edge.from].push({ to: edge.to, weight: weightFromTo });
      adjList[edge.to].push({ to: edge.from, weight: weightToFrom });
    });

    while (unvisited.size > 0) {
      // Find node with minimum distance
      let currentId = '';
      let minDistance = Infinity;
      unvisited.forEach(nodeId => {
        if (distances[nodeId] < minDistance) {
          minDistance = distances[nodeId];
          currentId = nodeId;
        }
      });

      if (!currentId || minDistance === Infinity) break;
      if (currentId === endNode) break;

      unvisited.delete(currentId);

      adjList[currentId].forEach(neighbor => {
        if (unvisited.has(neighbor.to)) {
          const alt = distances[currentId] + neighbor.weight;
          if (alt < distances[neighbor.to]) {
            distances[neighbor.to] = alt;
            previous[neighbor.to] = currentId;
          }
        }
      });
    }

    // Reconstruct path
    const path: string[] = [];
    let curr: string | null = endNode;
    while (curr !== null) {
      path.unshift(curr);
      curr = previous[curr];
    }

    if (path[0] === startNode) {
      setComputedPath(path);
    } else {
      setComputedPath([]);
    }
  };

  const handleResetRoute = () => {
    setComputedPath([]);
  };

  return (
    <div className="dashboard-grid animate-fade-in" style={{ width: '100%' }}>
      
      {/* Visual Map Render (Left Span) */}
      <div className="panel" style={{ gridColumn: 'span 7', display: 'flex', flexDirection: 'column', height: '640px', position: 'relative' }}>
        <div className="panel-title" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Map size={18} style={{ color: 'var(--accent-secondary)' }} />
            <span>Interactive Venue Blueprint</span>
          </div>
          <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>GPS Mock Overlays Active</span>
        </div>

        {/* SVG Container */}
        <div style={{ flex: 1, position: 'relative', background: '#030712', borderRadius: '12px', border: '1px solid var(--panel-border)', overflow: 'hidden' }}>
          <svg viewBox="0 0 100 100" width="100%" height="100%" style={{ display: 'block' }}>
            
            {/* Draw grid lines for high-tech aesthetic */}
            <defs>
              <pattern id="grid" width="10" height="10" patternUnits="userSpaceOnUse">
                <path d="M 10 0 L 0 0 0 10" fill="none" stroke="rgba(255,255,255,0.03)" strokeWidth="0.5" />
              </pattern>
            </defs>
            <rect width="100" height="100" fill="url(#grid)" />

            {/* Render Links / Edges */}
            {STADIUM_EDGES.map((edge, idx) => {
              const fromNode = STADIUM_NODES.find(n => n.id === edge.from);
              const toNode = STADIUM_NODES.find(n => n.id === edge.to);
              if (!fromNode || !toNode) return null;

              return (
                <line
                  key={idx}
                  x1={fromNode.x}
                  y1={fromNode.y}
                  x2={toNode.x}
                  y2={toNode.y}
                  stroke="rgba(255, 255, 255, 0.08)"
                  strokeWidth="0.8"
                />
              );
            })}

            {/* Computed Evacuation Route Path */}
            {computedPath.length > 0 && (
              <g>
                {getPathCoords().map((pt, idx, arr) => {
                  if (idx === 0) return null;
                  const prev = arr[idx - 1];
                  return (
                    <line
                      key={idx}
                      x1={prev.x}
                      y1={prev.y}
                      x2={pt.x}
                      y2={pt.y}
                      stroke="var(--accent-primary)"
                      strokeWidth="2"
                      strokeDasharray="4,2"
                      className="pulsing-path"
                    />
                  );
                })}
              </g>
            )}

            {/* Render Node Circles with density highlight */}
            {STADIUM_NODES.map(node => {
              // Custom colors based on type
              let color = 'rgba(255,255,255,0.2)';
              let radius = 2.5;

              if (showDensity) {
                if (node.id.includes('concourse_a') || node.id.includes('north')) color = 'rgba(0,230,118,0.25)'; // Normal
                if (node.id.includes('concourse_b') || node.id.includes('east')) color = 'rgba(255,145,0,0.55)'; // Heavy
                if (node.id.includes('concourse_c') || node.id.includes('south')) color = 'rgba(255,23,68,0.65)'; // Crit
                if (node.id.includes('concourse_d') || node.id.includes('west')) color = 'rgba(0,230,118,0.25)'; // Normal
              }

              return (
                <g key={node.id}>
                  <circle
                    cx={node.x}
                    cy={node.y}
                    r={radius}
                    fill={color}
                    stroke="rgba(255,255,255,0.3)"
                    strokeWidth="0.5"
                  />
                  <text
                    x={node.x}
                    y={node.y - 4}
                    fill="var(--text-secondary)"
                    fontSize="1.8"
                    textAnchor="middle"
                    fontWeight="600"
                    style={{ pointerEvents: 'none' }}
                  >
                    {node.name.split(' (')[0]}
                  </text>
                </g>
              );
            })}

            {/* Overlays: Active Responders (GPS Pins) */}
            {showResponders && (
              <>
                {/* Volunteers */}
                {state.volunteers.map(vol => (
                  <g key={vol.id}>
                    <title>{`${vol.name} (${vol.status})`}</title>
                    <circle
                      cx={vol.location.x}
                      cy={vol.location.y}
                      r="1.8"
                      fill="var(--accent-secondary)"
                      stroke="#ffffff"
                      strokeWidth="0.4"
                    />
                  </g>
                ))}
                {/* Medical Units */}
                {state.medicalResponders.map(med => (
                  <g key={med.id}>
                    <title>{`${med.name} (${med.status})`}</title>
                    <polygon
                      points={`${med.location.x},${med.location.y - 2.2} ${med.location.x - 1.8},${med.location.y + 1.2} ${med.location.x + 1.8},${med.location.y + 1.2}`}
                      fill="var(--accent-primary)"
                      stroke="#ffffff"
                      strokeWidth="0.4"
                    />
                  </g>
                ))}
              </>
            )}

            {/* Overlays: Live Alarm Incidents */}
            {showIncidents && (
              <>
                {state.incidents.filter(i => i.status !== 'Resolved').map(inc => (
                  <g key={inc.id} className="blink-alert">
                    <circle
                      cx={inc.location.x}
                      cy={inc.location.y}
                      r="3.5"
                      fill="rgba(255,23,68,0.2)"
                    />
                    <circle
                      cx={inc.location.x}
                      cy={inc.location.y}
                      r="1.5"
                      fill="var(--accent-danger)"
                      stroke="#ffffff"
                      strokeWidth="0.4"
                    />
                  </g>
                ))}
              </>
            )}

          </svg>

          {/* Quick HUD Legends */}
          <div style={{ position: 'absolute', bottom: '12px', left: '12px', background: 'rgba(3,7,18,0.85)', padding: '10px 14px', borderRadius: '8px', border: '1px solid var(--panel-border)', display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <span style={{ fontSize: '0.68rem', fontWeight: 'bold', textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: '2px' }}>Map HUD Legend</span>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.72rem' }}>
              <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: 'var(--accent-secondary)' }}></span>
              <span>Volunteer Responder Unit</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.72rem' }}>
              <span style={{ width: '0', height: '0', borderLeft: '5px solid transparent', borderRight: '5px solid transparent', borderBottom: '8px solid var(--accent-primary)' }}></span>
              <span>Paramedic Medical Unit</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.72rem' }}>
              <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: 'var(--accent-danger)', display: 'inline-block' }} className="blink-alert"></span>
              <span>Active Threat Alarm</span>
            </div>
          </div>
        </div>
      </div>

      {/* Control Console (Right Column) */}
      <div className="panel" style={{ gridColumn: 'span 5', display: 'flex', flexDirection: 'column', gap: '20px' }}>
        <div className="panel-title">
          <Layers size={16} style={{ color: 'var(--accent-primary)' }} />
          <span>Layer Control Dashboard</span>
        </div>

        {/* Toggle Switches */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          <label className="form-label" style={{ marginBottom: '4px' }}>Toggle GIS Filters</label>
          
          <button
            onClick={() => setShowDensity(!showDensity)}
            className={cn('btn', showDensity ? 'btn-success' : 'btn-secondary')}
            style={{ justifyContent: 'flex-start', fontSize: '0.85rem' }}
          >
            <Flame size={16} />
            <span>Crowd Flow Heatmap Overlay</span>
          </button>

          <button
            onClick={() => setShowResponders(!showResponders)}
            className={cn('btn', showResponders ? 'btn-success' : 'btn-secondary')}
            style={{ justifyContent: 'flex-start', fontSize: '0.85rem' }}
          >
            <Users size={16} />
            <span>Telemetry GPS Responders</span>
          </button>

          <button
            onClick={() => setShowIncidents(!showIncidents)}
            className={cn('btn', showIncidents ? 'btn-success' : 'btn-secondary')}
            style={{ justifyContent: 'flex-start', fontSize: '0.85rem' }}
          >
            <AlertTriangle size={16} />
            <span>Security Threat Alarms</span>
          </button>
        </div>

        {/* Evacuation Routing Interface */}
        <div style={{ borderTop: '1px solid rgba(255,255,255,0.08)', paddingTop: '16px' }}>
          <div className="panel-title" style={{ fontSize: '0.9rem', marginBottom: '12px' }}>
            <Compass size={14} style={{ color: 'var(--accent-secondary)' }} />
            <span>Evacuation Egress Pathfinder</span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <div className="form-group">
              <label className="form-label" htmlFor="start-sector">Origin Danger Sector</label>
              <select
                id="start-sector"
                className="form-input"
                value={startNode}
                onChange={(e) => setStartNode(e.target.value)}
                style={{ background: 'rgba(255,255,255,0.03)' }}
              >
                {STADIUM_NODES.map(n => (
                  <option key={n.id} value={n.id}>{n.name}</option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="end-gate">Emergency Egress Exit</label>
              <select
                id="end-gate"
                className="form-input"
                value={endNode}
                onChange={(e) => setEndNode(e.target.value)}
                style={{ background: 'rgba(255,255,255,0.03)' }}
              >
                {STADIUM_NODES.filter(n => n.type === 'gate' || n.type === 'transit').map(n => (
                  <option key={n.id} value={n.id}>{n.name}</option>
                ))}
              </select>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <input
                id="avoid-congestion"
                type="checkbox"
                checked={avoidCongestion}
                onChange={(e) => setAvoidCongestion(e.target.checked)}
                style={{ width: '16px', height: '16px', accentColor: 'var(--accent-primary)' }}
              />
              <label htmlFor="avoid-congestion" style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', cursor: 'pointer' }}>
                Dynamically avoid congested gates (Dijkstra)
              </label>
            </div>

            <div style={{ display: 'flex', gap: '8px', marginTop: '4px' }}>
              <button
                onClick={calculateRoute}
                className="btn btn-primary"
                style={{ flex: 1, height: '36px', fontSize: '0.82rem' }}
              >
                <Play size={14} />
                Calculate Route
              </button>
              <button
                onClick={handleResetRoute}
                className="btn btn-secondary"
                style={{ width: '40px', height: '36px', padding: 0 }}
                title="Reset Route"
              >
                <RotateCcw size={14} />
              </button>
            </div>

            {/* Route Stats Block */}
            {computedPath.length > 0 && (
              <div style={{ background: 'rgba(0,230,118,0.02)', border: '1px solid rgba(0,230,118,0.1)', padding: '12px', borderRadius: '8px', marginTop: '6px' }}>
                <h5 style={{ fontSize: '0.78rem', color: 'var(--accent-primary)', fontWeight: 'bold', marginBottom: '6px' }}>Computed Route Details</h5>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                  <p>Route hops: <span style={{ color: 'var(--text-primary)', fontWeight: 'bold' }}>{computedPath.length - 1} sectors</span></p>
                  <p>Estimated Egress Time: <span style={{ color: 'var(--text-primary)', fontWeight: 'bold' }}>{(computedPath.length * 1.5).toFixed(1)} mins</span></p>
                  <p style={{ marginTop: '4px', color: 'var(--text-muted)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    Path: {computedPath.map(n => STADIUM_NODES.find(node => node.id === n)?.name.split(' (')[0]).join(' → ')}
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>

      </div>

      <style>{`
        .pulsing-path {
          animation: dash 3s linear infinite;
        }
        @keyframes dash {
          to {
            stroke-dashoffset: -20;
          }
        }
      `}</style>

    </div>
  );
};
export default StadiumMap;
