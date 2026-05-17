import React from 'react'

interface GlassCardProps {
  children: React.ReactNode
  className?: string
  glow?: 'red' | 'blue' | 'purple' | 'green' | 'none'
}

export default function GlassCard({ children, className = '', glow = 'blue' }: GlassCardProps) {
  const glowClass = glow === 'none' ? '' :
    glow === 'red' ? 'shadow-[0_0_20px_rgba(255,45,85,0.25),inset_0_0_20px_rgba(255,45,85,0.04)]' :
    glow === 'blue' ? 'shadow-[0_0_20px_rgba(0,212,255,0.25),inset_0_0_20px_rgba(0,212,255,0.04)]' :
    glow === 'purple' ? 'shadow-[0_0_20px_rgba(180,77,255,0.25)]' :
    'shadow-[0_0_20px_rgba(0,255,136,0.2)]'
  
  return (
    <div className={`glass-card ${glowClass} ${className}`}>
      {children}
    </div>
  )
}
