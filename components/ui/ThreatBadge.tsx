interface ThreatBadgeProps {
  severity: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW' | 'INFO'
  className?: string
}

export default function ThreatBadge({ severity, className = '' }: ThreatBadgeProps) {
  const baseClasses = "font-mono text-xs uppercase tracking-widest px-2 py-0.5 rounded-full inline-block"
  
  const severityClasses = {
    CRITICAL: 'bg-cyber-red/20 text-cyber-red border border-cyber-red animate-glow-red',
    HIGH: 'bg-cyber-red/20 text-cyber-red border border-cyber-red',
    MEDIUM: 'bg-cyber-amber/20 text-cyber-amber border border-cyber-amber',
    LOW: 'bg-cyber-blue/20 text-cyber-blue border border-cyber-blue',
    INFO: 'bg-cyber-muted/20 text-cyber-text border border-cyber-muted'
  }

  return (
    <span className={`${baseClasses} ${severityClasses[severity]} ${className}`}>
      {severity}
    </span>
  )
}
