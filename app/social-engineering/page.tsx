'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { BrainCircuit } from 'lucide-react'
import GlassCard from '../../components/ui/GlassCard'
import ScanAnimation from '../../components/ui/ScanAnimation'
import RadarChart from '../../components/charts/RadarChart'
import ThreatBadge from '../../components/ui/ThreatBadge'
import { sampleEmails } from '../../lib/mockData'

export default function SocialEngineering() {
  const [inputText, setInputText] = useState('')
  const [isScanning, setIsScanning] = useState(false)
  const [hasScanned, setHasScanned] = useState(false)
  const [analysisResult, setAnalysisResult] = useState<any>(null)
  const [error, setError] = useState<string | null>(null)

  const handleScan = async () => {
    setIsScanning(true)
    setHasScanned(false)
    setError(null)
    
    try {
      const res = await fetch('/api/analyze-email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ emailText: inputText })
      })
      
      const data = await res.json()
      
      if (!res.ok) throw new Error(data.error || 'Failed to analyze')
      
      setAnalysisResult(data)
      setHasScanned(true)
    } catch (err: any) {
      setError(err.message)
    } finally {
      setIsScanning(false)
    }
  }

  const handleScanComplete = () => {
    // We handle state in handleScan now, but keep this for animation sync if needed
  }

  const resultData = analysisResult || sampleEmails[0]
  const mockTactics = resultData.findings?.map((f: any) => ({
    name: f.title,
    severity: f.severity,
    mitre: 'T1566', // simplified mapping
    desc: f.explanation,
    excerpt: f.excerpt || '...'
  })) || []

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.25 }}
      className="w-full px-6 py-6"
    >
      
      {!hasScanned && (
        <div className="max-w-4xl mx-auto mt-10 relative">
          <ScanAnimation isVisible={isScanning} onComplete={() => {}} />
          
          <GlassCard glow={error ? 'red' : 'purple'} className="p-8 relative">
            {error && (
              <div className="absolute top-0 left-0 w-full bg-cyber-red/20 text-cyber-red p-2 text-center text-xs font-mono border-b border-cyber-red/30">
                ERROR: {error}
              </div>
            )}
            <div className="flex items-center gap-3 mb-6 text-cyber-purple">
              <BrainCircuit size={28} />
              <h2 className="font-mono text-xl uppercase tracking-widest">Cognitive Threat Engine</h2>
            </div>
            <textarea
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder="Paste email or message to analyze psychological manipulation tactics..."
              className="w-full h-64 bg-cyber-bg/80 border border-cyber-border rounded p-4 font-mono text-sm text-cyber-text focus:outline-none focus:border-cyber-purple resize-none mb-6"
            />
            <button
              onClick={handleScan}
              disabled={isScanning || inputText.length === 0}
              className="w-full py-4 bg-cyber-purple/10 border border-cyber-purple text-cyber-purple font-mono font-bold tracking-widest uppercase rounded hover:bg-cyber-purple/20 transition-all hover:shadow-[0_0_20px_rgba(180,77,255,0.4)] disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Analyze Manipulation
            </button>
          </GlassCard>
        </div>
      )}

      {hasScanned && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 h-full">
          
          <div className="col-span-1 lg:col-span-2 flex justify-between items-end mb-2">
            <h1 className="font-mono text-xl text-cyber-text uppercase tracking-widest flex items-center gap-2">
              <BrainCircuit className="text-cyber-purple" /> Analysis Results
            </h1>
            <button onClick={() => setHasScanned(false)} className="text-cyber-muted hover:text-cyber-blue font-mono text-xs border border-cyber-border px-3 py-1 rounded">
              [ NEW SCAN ]
            </button>
          </div>

          <GlassCard glow="none" className="p-5 min-h-[300px]">
            <h2 className="font-mono text-xs uppercase tracking-widest text-cyber-muted mb-4">Manipulation Tactics Radar</h2>
            <RadarChart data={resultData.radarData} />
          </GlassCard>

          <GlassCard glow="none" className="p-5">
             <h2 className="font-mono text-xs uppercase tracking-widest text-cyber-muted mb-4">Emotional Intensity Timeline</h2>
             <div className="h-[300px] flex items-end relative overflow-hidden bg-cyber-surface/30 rounded border border-cyber-border/30">
               {/* Mock area chart with CSS gradient */}
               <div className="absolute inset-0 bg-gradient-to-b from-cyber-red/20 to-transparent" style={{ clipPath: 'polygon(0 40%, 20% 20%, 40% 10%, 60% 50%, 80% 20%, 100% 0, 100% 100%, 0 100%)' }}></div>
               <svg className="absolute inset-0 w-full h-full" preserveAspectRatio="none">
                 <path d="M0,120 Q60,60 120,30 T240,150 T360,60 T480,0" fill="none" stroke="#ff2d55" strokeWidth="2" vectorEffect="non-scaling-stroke" />
               </svg>
               {/* Zero line */}
               <div className="absolute w-full h-px bg-cyber-border/50 top-1/2"></div>
               {/* Annotations */}
               <div className="absolute top-[10%] left-[80%] font-mono text-[10px] text-cyber-red bg-cyber-bg/80 px-2 border border-cyber-red/30 rounded">FEAR PEAK</div>
             </div>
          </GlassCard>

          <GlassCard glow="none" className="p-5 col-span-1">
            <h2 className="font-mono text-xs uppercase tracking-widest text-cyber-muted mb-4">Psychological Tactics Detected</h2>
            <div className="flex flex-col gap-4 max-h-[300px] overflow-y-auto custom-scrollbar pr-2">
              {mockTactics.map((tactic: any, i: number) => (
                <div key={i} className="border-l-2 border-cyber-purple pl-3 pb-2">
                  <div className="flex items-center gap-2 mb-1 justify-between">
                    <div className="flex items-center gap-2">
                      <ThreatBadge severity={tactic.severity} />
                      <span className="font-sans font-bold text-sm text-cyber-text">{tactic.name}</span>
                    </div>
                    <span className="font-mono text-[10px] text-cyber-muted bg-cyber-surface px-1.5 py-0.5 rounded">{tactic.mitre}</span>
                  </div>
                  <div className="text-sm font-sans text-cyber-muted mb-2">
                    {tactic.desc}
                  </div>
                  <div className="font-mono text-[11px] text-cyber-amber bg-cyber-surface px-2 py-1 border border-cyber-border/30 rounded inline-block">
                    "{tactic.excerpt}"
                  </div>
                </div>
              ))}
            </div>
          </GlassCard>

          <GlassCard glow="none" className="p-5 col-span-1 flex flex-col">
            <h2 className="font-mono text-xs uppercase tracking-widest text-cyber-muted mb-4">Linguistic Word Cloud</h2>
            <div className="flex-1 flex flex-wrap justify-center items-center gap-4 p-4 content-center bg-cyber-surface/30 rounded border border-cyber-border/30">
              {resultData.keywords?.map((kw: any, i: number) => (
                <span key={i} className={`${kw.threat === 'high' ? 'text-cyber-red font-bold' : kw.threat === 'medium' ? 'text-cyber-amber font-bold' : 'text-cyber-text'} text-${kw.count > 2 ? '3xl' : kw.count === 2 ? 'xl' : 'sm'} hover:scale-110 transition-transform cursor-default`} title={`Count: ${kw.count}`}>{kw.word}</span>
              ))}
            </div>
          </GlassCard>

        </div>
      )}

    </motion.div>
  )
}
