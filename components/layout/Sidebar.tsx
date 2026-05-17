'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { ShieldAlert, LayoutDashboard, Mail, Link as LinkIcon, BrainCircuit, CalendarClock, Zap, Crosshair, Network } from 'lucide-react'

const navItems = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/email-analyzer', label: 'Email Analyzer', icon: Mail },
  { href: '/link-intelligence', label: 'Link Intelligence', icon: LinkIcon },
  { href: '/social-engineering', label: 'Social Engineering', icon: BrainCircuit },
  { href: '/campaign-timeline', label: 'Campaign Timeline', icon: CalendarClock },
  { href: '/threat-correlation', label: 'Threat Correlation', icon: Zap },
  { href: '/awareness-sim', label: 'Awareness Sim', icon: Crosshair },
  { href: '/attack-flow', label: 'Attack Flow', icon: Network },
]

export default function Sidebar({ onMobileClose }: { onMobileClose?: () => void }) {
  const pathname = usePathname()

  return (
    <aside
      className="h-full w-64 bg-cyber-surface border-r border-cyber-border z-50 overflow-y-auto flex flex-col"
    >
      <div className="p-6 pb-2 border-b border-cyber-border">
        <div className="flex items-center space-x-2 text-cyber-blue font-mono mb-1">
          <ShieldAlert size={24} className="text-cyber-red" />
          <span className="text-lg font-bold tracking-tight">PhishGuard</span>
        </div>
        <div className="text-xs font-mono text-cyber-muted tracking-wide">
          Intelligence Platform v2.1
        </div>
      </div>

      <div className="px-4 py-4 text-xs font-mono text-cyber-muted tracking-widest uppercase">
        Navigation
      </div>

      <nav className="flex-1 px-3 space-y-1">
        {navItems.map((item) => {
          const isActive = pathname === item.href || (pathname === '/' && item.href === '/dashboard')
          const Icon = item.icon

          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onMobileClose}
              className={`flex items-center space-x-3 px-4 py-3 rounded-md transition-all duration-200 group ${
                isActive
                  ? 'bg-[rgba(255,45,85,0.08)] border-l-4 border-cyber-red text-cyber-red shadow-[inset_0_0_20px_rgba(255,45,85,0.05)]'
                  : 'text-cyber-text hover:bg-[rgba(0,212,255,0.05)] border-l-4 border-transparent hover:border-[rgba(0,212,255,0.4)]'
              }`}
            >
              <Icon size={18} className={isActive ? 'text-cyber-red' : 'text-cyber-muted group-hover:text-cyber-text transition-colors'} />
              <span className="font-sans text-sm font-medium">{item.label}</span>
            </Link>
          )
        })}
      </nav>

      <div className="mt-auto px-4 py-4 border-t border-cyber-border">
        <div className="text-xs font-mono text-cyber-muted tracking-widest uppercase mb-4">
          Threat Status
        </div>
        <div className="flex items-center space-x-2 mb-3">
          <div className="w-2 h-2 rounded-full bg-cyber-red live-dot"></div>
          <span className="font-mono text-xs text-cyber-red font-bold">LIVE THREAT LEVEL: HIGH</span>
        </div>
        <div className="relative w-full h-1.5 bg-cyber-card rounded-full overflow-hidden mb-1">
          <div className="absolute top-0 left-0 h-full bg-cyber-red w-[78%] animate-pulse-slow"></div>
        </div>
        <div className="text-right font-mono text-xs text-cyber-muted">78%</div>
      </div>

      <div className="px-4 py-4 border-t border-cyber-border bg-cyber-card/50">
        <div className="text-xs font-mono text-cyber-muted tracking-widest uppercase mb-3">
          System
        </div>
        <div className="font-mono text-[10px] text-cyber-text mb-1">
          <span className="text-cyber-blue">1,284</span> threats detected today
        </div>
        <div className="font-mono text-[10px] text-cyber-muted">
          Engine: Active | DB: 2.1.4
        </div>
      </div>
    </aside>
  )
}
