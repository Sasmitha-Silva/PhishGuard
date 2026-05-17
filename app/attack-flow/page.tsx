'use client'

import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Play, Pause, RotateCcw, Mail, MousePointer2, Key, Smartphone, Unlock, Network, Database, Check } from 'lucide-react'
import GlassCard from '../../components/ui/GlassCard'
import { attackStages } from '../../lib/mockData'

const icons = { Mail, MousePointer2, Key, Smartphone, Unlock, Network, Database }

export default function AttackFlow() {
  const [activeStageId, setActiveStageId] = useState<string | null>(null)
  const [compromisedStages, setCompromisedStages] = useState<string[]>([])
  const [isPlaying, setIsPlaying] = useState(false)
  const [speed, setSpeed] = useState(1)

  useEffect(() => {
    let timer: NodeJS.Timeout
    
    if (isPlaying) {
      const delay = 1500 / speed
      
      const nextStageIndex = activeStageId 
        ? attackStages.findIndex(s => s.id === activeStageId) + 1 
        : 0

      if (nextStageIndex < attackStages.length) {
        timer = setTimeout(() => {
          const prevStage = activeStageId
          if (prevStage) setCompromisedStages(prev => [...new Set([...prev, prevStage])])
          setActiveStageId(attackStages[nextStageIndex].id)
        }, delay)
      } else {
        timer = setTimeout(() => {
          setCompromisedStages(prev => [...new Set([...prev, activeStageId!])])
          setIsPlaying(false)
        }, delay)
      }
    }

    return () => clearTimeout(timer)
  }, [activeStageId, isPlaying, speed])

  const handleReset = () => {
    setIsPlaying(false)
    setActiveStageId(null)
    setCompromisedStages([])
  }

  const activeStage = attackStages.find(s => s.id === activeStageId) || attackStages[0]

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.25 }}
      className="w-full px-6 py-6 h-[calc(100vh-3.5rem)] flex flex-col gap-6"
    >
      {/* Tabs */}
      <div className="flex border-b border-cyber-border/50 shrink-0 overflow-x-auto custom-scrollbar">
        {['Standard Phishing', 'Spear Phishing', 'Business Email Compromise', 'Smishing'].map((tab, i) => (
          <button
            key={tab}
            className={`px-6 py-3 font-mono text-xs tracking-widest uppercase transition-colors whitespace-nowrap ${
              i === 0 
                ? 'text-cyber-blue border-b-2 border-cyber-blue bg-cyber-blue/5' 
                : 'text-cyber-muted hover:text-cyber-text'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      <div className="flex flex-col lg:flex-row gap-6 flex-1 min-h-[500px] lg:min-h-0">
        
        {/* Diagram Area */}
        <GlassCard glow="none" className="flex-1 p-4 sm:p-6 flex flex-col relative overflow-hidden min-h-[400px]">
          
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 mb-8 z-10 shrink-0">
            <div className="flex items-center gap-2">
              <button 
                onClick={() => setIsPlaying(!isPlaying)} 
                className={`flex items-center gap-2 px-4 py-2 font-mono font-bold text-xs tracking-widest rounded transition-colors ${isPlaying ? 'bg-cyber-surface border border-cyber-border text-cyber-text' : 'bg-cyber-blue text-[#0a0f1e] hover:bg-white'}`}
              >
                {isPlaying ? <Pause size={14} /> : <Play size={14} />}
                {isPlaying ? 'PAUSE' : 'RUN'}
              </button>
              <button 
                onClick={handleReset}
                className="flex items-center gap-2 px-3 py-2 border border-cyber-border/50 text-cyber-muted hover:text-cyber-text hover:border-cyber-border rounded font-mono text-xs transition-colors"
              >
                <RotateCcw size={14} /> <span className="hidden sm:inline">RESET</span>
              </button>
            </div>
            
            <div className="sm:ml-auto flex items-center gap-3 font-mono text-xs text-cyber-muted">
              Speed:
              <button onClick={() => setSpeed(1)} className={`px-2 py-1 rounded ${speed === 1 ? 'bg-cyber-blue/20 text-cyber-blue' : ''}`}>1×</button>
              <button onClick={() => setSpeed(2)} className={`px-2 py-1 rounded ${speed === 2 ? 'bg-cyber-blue/20 text-cyber-blue' : ''}`}>2×</button>
            </div>
          </div>

          <div className="flex-1 relative flex items-center p-4 sm:p-8 overflow-x-auto custom-scrollbar">
            <div className="flex items-center min-w-max relative w-full justify-between">
              
              {/* Connecting Lines Base */}
              <div className="absolute left-8 right-8 top-1/2 h-0.5 bg-cyber-border/30 -translate-y-1/2 z-0" />
              
              {/* Nodes & Active Lines */}
              {attackStages.map((stage, idx) => {
                const Icon = icons[stage.icon as keyof typeof icons] || Network
                const isActive = activeStageId === stage.id
                const isCompromised = compromisedStages.includes(stage.id)
                const isPending = !isActive && !isCompromised

                // Draw active line connecting to previous
                let activeLine = null
                if (idx > 0) {
                  const prevIsCompromised = compromisedStages.includes(attackStages[idx-1].id)
                  if (prevIsCompromised) {
                    activeLine = (
                      <div className={`absolute right-full top-1/2 h-0.5 -translate-y-1/2 z-0 w-[calc(100%+2rem)] sm:w-[calc(100%+3rem)] -mx-4 sm:-mx-6 ${
                        isCompromised ? 'bg-cyber-red' : isActive ? 'bg-cyber-blue' : 'bg-transparent'
                      }`} />
                    )
                  }
                }

                return (
                  <div key={stage.id} className="relative z-10 flex flex-col items-center gap-4 mx-4 sm:mx-6 first:ml-0 last:mr-0">
                    {activeLine}
                    
                    <motion.div 
                      className={`w-12 h-12 sm:w-16 sm:h-16 rounded-xl border-2 flex items-center justify-center transition-all duration-300 ${
                        isActive 
                          ? 'bg-cyber-blue/10 border-cyber-blue text-cyber-blue shadow-[0_0_20px_rgba(0,212,255,0.4)] scale-110' 
                          : isCompromised 
                            ? 'bg-cyber-red/10 border-cyber-red text-cyber-red' 
                            : 'bg-cyber-surface border-cyber-border text-cyber-muted'
                      }`}
                      animate={isCompromised ? { x: [0, -5, 5, -5, 5, 0] } : {}}
                      transition={{ duration: 0.4 }}
                    >
                      <Icon className="w-5 h-5 sm:w-6 sm:h-6" />
                      
                      {/* Data Exfil particles */}
                      {isActive && stage.id === 's7' && (
                        <div className="absolute inset-0 flex justify-center pointer-events-none">
                           {[1,2,3,4,5].map(i => (
                             <motion.div 
                               key={i}
                               className="absolute w-1.5 h-1.5 sm:w-2 sm:h-2 bg-cyber-red rounded-full"
                               initial={{ y: 0, opacity: 1, scale: 0.5 }}
                               animate={{ y: -60 - Math.random() * 40, opacity: 0, scale: 1, x: (Math.random() - 0.5) * 40 }}
                               transition={{ duration: 1, repeat: Infinity, delay: i * 0.2 }}
                             />
                           ))}
                        </div>
                      )}
                    </motion.div>
                    
                    <div className="w-24 sm:w-32 text-center">
                      <div className={`font-mono text-[10px] sm:text-xs font-bold mb-1 ${isActive ? 'text-cyber-blue animate-pulse' : isCompromised ? 'text-cyber-red' : 'text-cyber-muted'}`}>
                        {stage.label}
                      </div>
                      <div className="font-sans text-[9px] sm:text-[10px] text-cyber-muted-hi leading-tight hidden sm:block">
                        {stage.description}
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>

          <div className="shrink-0 mt-8">
            <div className="font-mono text-xs tracking-widest uppercase text-cyber-muted mb-3">Global Success Rate by Stage</div>
            <div className="flex gap-1 h-8">
              {attackStages.map(stage => (
                <div key={stage.id} className="flex-1 relative group cursor-help">
                  <div 
                    className="absolute bottom-0 left-0 right-0 rounded-sm transition-all"
                    style={{ 
                      height: `${stage.successRate}%`, 
                      background: `hsl(${120 - stage.successRate * 1.2}, 100%, 50%, 0.5)`,
                      borderTop: `2px solid hsl(${120 - stage.successRate * 1.2}, 100%, 50%)`
                    }} 
                  />
                  <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-cyber-surface border border-cyber-border text-cyber-text font-mono text-[10px] px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity z-20 whitespace-nowrap">
                    {stage.successRate}% Success
                  </div>
                </div>
              ))}
            </div>
          </div>
        </GlassCard>

        {/* Detail Panel */}
        <AnimatePresence mode="wait">
          <motion.div 
            key={activeStage.id}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.2 }}
            className="w-full lg:w-96 shrink-0"
          >
            <GlassCard glow={compromisedStages.includes(activeStage.id) ? 'red' : activeStageId === activeStage.id ? 'blue' : 'none'} className="h-full p-6 flex flex-col">
              
              <div className="mb-6">
                <div className="font-mono text-[10px] text-cyber-blue tracking-widest uppercase mb-1">Stage {activeStage.step} of 7</div>
                <h2 className="font-sans text-2xl text-cyber-text font-bold mb-2">{activeStage.label}</h2>
                <div className="font-mono text-xs text-cyber-muted bg-cyber-surface px-2 py-1 rounded inline-block border border-cyber-border/50">
                  MITRE ATT&CK: <span className="text-cyber-amber">{activeStage.mitreId}</span> — {activeStage.mitreName}
                </div>
              </div>

              <div className="flex-1 overflow-y-auto custom-scrollbar pr-2 space-y-6">
                
                <div>
                  <h3 className="font-mono text-xs uppercase tracking-widest text-cyber-muted mb-2 border-b border-cyber-border/30 pb-1">What's Happening</h3>
                  <p className="font-sans text-sm text-cyber-text leading-relaxed">
                    {activeStage.attackerPerspective}
                  </p>
                </div>

                <div>
                  <h3 className="font-mono text-xs uppercase tracking-widest text-cyber-muted mb-2 border-b border-cyber-border/30 pb-1">Victim Sees</h3>
                  <div className="font-mono text-xs text-cyber-muted-hi bg-cyber-bg/50 p-3 rounded border border-cyber-border/30">
                    "{activeStage.victimPerspective}"
                  </div>
                </div>

                <div>
                  <h3 className="font-mono text-xs uppercase tracking-widest text-cyber-muted mb-2 border-b border-cyber-border/30 pb-1">Detection Opportunities</h3>
                  <ul className="space-y-2">
                    {activeStage.detectionOpportunities.map((opp, i) => (
                      <li key={i} className="flex items-start gap-2 text-sm font-sans text-cyber-text">
                        <Check size={16} className="text-cyber-green shrink-0 mt-0.5" />
                        <span>{opp}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div>
                  <h3 className="font-mono text-xs uppercase tracking-widest text-cyber-muted mb-2 border-b border-cyber-border/30 pb-1">Defense</h3>
                  <p className="font-sans text-sm text-cyber-blue leading-relaxed bg-cyber-blue/5 p-3 rounded border border-cyber-blue/20">
                    {activeStage.defenseRecommendation}
                  </p>
                </div>

              </div>

              <div className="mt-6 pt-4 border-t border-cyber-border/50 grid grid-cols-2 gap-4 shrink-0">
                <div>
                  <div className="font-mono text-[10px] text-cyber-muted tracking-widest uppercase mb-1">Avg Time</div>
                  <div className="font-mono text-lg text-cyber-text">{activeStage.avgTimeSeconds}s</div>
                </div>
                <div>
                  <div className="font-mono text-[10px] text-cyber-muted tracking-widest uppercase mb-1">Success Rate</div>
                  <div className="font-mono text-lg text-cyber-red">{activeStage.successRate}%</div>
                </div>
              </div>

            </GlassCard>
          </motion.div>
        </AnimatePresence>

      </div>
    </motion.div>
  )
}
