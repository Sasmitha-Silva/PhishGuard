'use client'

import { threatFeedItems } from '../../lib/mockData'

export default function ThreatTicker() {
  const displayItems = [...threatFeedItems.slice(0, 5), ...threatFeedItems.slice(0, 5)]

  return (
    <div className="w-full flex whitespace-nowrap overflow-hidden">
      <div className="flex ticker-track">
        {displayItems.map((item, i) => (
          <div key={`${item.id}-${i}`} className="flex items-center space-x-3 px-6 py-1">
            <span className={`font-mono text-[9px] px-1.5 py-0.5 rounded border ${
              item.severity === 'CRITICAL' ? 'border-cyber-red text-cyber-red bg-cyber-red/10' :
              item.severity === 'HIGH' ? 'border-cyber-amber text-cyber-amber bg-cyber-amber/10' :
              item.severity === 'MEDIUM' ? 'border-cyber-blue text-cyber-blue bg-cyber-blue/10' :
              'border-cyber-muted text-cyber-muted bg-cyber-surface'
            }`}>
              {item.type.toUpperCase()}
            </span>
            <span className="text-xs text-cyber-text font-sans truncate max-w-xs">{item.description}</span>
            <span className="text-[10px] text-cyber-muted font-mono">{item.timestamp}</span>
            <div className={`w-1 h-1 rounded-full ${
              item.severity === 'CRITICAL' ? 'bg-cyber-red' :
              item.severity === 'HIGH' ? 'bg-cyber-amber' :
              item.severity === 'MEDIUM' ? 'bg-cyber-blue' :
              'bg-cyber-muted'
            }`} />
          </div>
        ))}
      </div>
    </div>
  )
}
