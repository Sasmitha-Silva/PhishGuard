'use client'

import { usePathname } from 'next/navigation'
import { Search, Bell } from 'lucide-react'
import ThreatTicker from '../ui/ThreatTicker'

export default function TopBar({ onMenuClick }: { onMenuClick?: () => void }) {
  const pathname = usePathname()
  
  const pageName = pathname === '/' || pathname === '/dashboard' ? 'DASHBOARD' : 
                   pathname.split('/')[1].replace('-', ' ').toUpperCase()

  return (
    <header className="sticky top-0 z-40 w-full h-14 bg-cyber-surface/90 backdrop-blur-md border-b border-cyber-border flex items-center justify-between px-4 md:px-6 shrink-0">
      
      {/* Left side: Hamburger (mobile) + Breadcrumb */}
      <div className="flex items-center space-x-3 md:space-x-2">
        <button onClick={onMenuClick} className="md:hidden text-cyber-muted hover:text-cyber-text">
          <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="3" y1="12" x2="21" y2="12"></line><line x1="3" y1="6" x2="21" y2="6"></line><line x1="3" y1="18" x2="21" y2="18"></line></svg>
        </button>
        <div className="flex items-center space-x-2 font-mono text-xs overflow-hidden">
          <span className="text-cyber-muted hidden sm:inline">PHISHGUARD</span>
          <span className="text-cyber-muted-hi hidden sm:inline">&gt;</span>
          <span className="text-cyber-text font-bold tracking-wider truncate">{pageName}</span>
        </div>
      </div>

      {/* Threat Ticker (hidden on mobile) */}
      <div className="hidden lg:flex flex-1 mx-8 max-w-2xl overflow-hidden h-8 items-center bg-cyber-card/50 rounded-full border border-cyber-border/50">
        <ThreatTicker />
      </div>

      {/* Right controls */}
      <div className="flex items-center space-x-4 md:space-x-6">
        <button className="text-cyber-muted hover:text-cyber-blue transition-colors hidden sm:block">
          <Search size={18} />
        </button>
        <button className="relative text-cyber-muted hover:text-cyber-text transition-colors">
          <Bell size={18} />
          <span className="absolute -top-1.5 -right-1.5 bg-cyber-red text-white text-[9px] font-mono font-bold px-1 rounded-full border border-cyber-surface">
            12
          </span>
        </button>
        
        <div className="h-4 w-px bg-cyber-border hidden sm:block"></div>
        
        <div className="flex items-center space-x-2 md:space-x-4">
          <div className="flex items-center space-x-1.5">
            <div className="w-2 h-2 rounded-full bg-cyber-red live-dot"></div>
            <span className="font-mono text-[10px] text-cyber-red font-bold hidden sm:inline">LIVE</span>
          </div>
          
          <div className="px-1.5 md:px-2 py-0.5 rounded border border-cyber-red bg-cyber-red/10 animate-glow-red">
            <span className="font-mono text-[9px] md:text-[10px] font-bold text-cyber-red tracking-wider">CRITICAL</span>
          </div>
        </div>
      </div>

    </header>
  )
}
