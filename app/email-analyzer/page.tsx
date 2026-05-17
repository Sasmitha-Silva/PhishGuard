'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ShieldAlert, AlertTriangle, CheckCircle2, Info } from 'lucide-react'
import GlassCard from '../../components/ui/GlassCard'
import ScanAnimation from '../../components/ui/ScanAnimation'
import GaugeChart from '../../components/charts/GaugeChart'
import RadarChart from '../../components/charts/RadarChart'
import ThreatBadge from '../../components/ui/ThreatBadge'
import { sampleEmails } from '../../lib/mockData'

export default function EmailAnalyzer() {
  const [activeTab, setActiveTab] = useState<'paste' | 'upload' | 'sample'>('paste')
  const [inputText, setInputText] = useState('')
  const [selectedSample, setSelectedSample] = useState(sampleEmails[0].id)
  const [isScanning, setIsScanning] = useState(false)
  const [hasScanned, setHasScanned] = useState(false)
  const [analysisResult, setAnalysisResult] = useState<any>(null)
  const [error, setError] = useState<string | null>(null)

  const activeEmail = analysisResult || (activeTab === 'sample' ? (sampleEmails.find(e => e.id === selectedSample) || sampleEmails[0]) : null)

  const handleScan = async () => {
    const textToScan = activeTab === 'sample' ? (sampleEmails.find(e => e.id === selectedSample)?.body || '') : inputText
    if (!textToScan) return

    setIsScanning(true)
    setHasScanned(false)
    setError(null)

    try {
      const res = await fetch('/api/analyze-email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ emailText: textToScan })
      })
      
      const data = await res.json()
      
      if (!res.ok) throw new Error(data.error || 'Failed to analyze')
      
      // Inject body back into result for rendering if it's missing
      setAnalysisResult({ ...data, body: textToScan })
      setHasScanned(true)
    } catch (err: any) {
      setError(err.message)
      // Fallback
      if (activeTab === 'sample') {
         setAnalysisResult(sampleEmails.find(e => e.id === selectedSample) || sampleEmails[0])
         setHasScanned(true)
      }
    } finally {
      setIsScanning(false)
    }
  }

  const handleScanComplete = () => {
    // Kept for animation sync
  }

  const renderHighlightedBody = () => {
    if (!activeEmail || !activeEmail.body) return null
    let highlightedText = activeEmail.body

    const patterns = activeEmail.highlightPatterns || []
    patterns.forEach(({ pattern, type }: any) => {
      try {
        const regex = new RegExp(`(${pattern})`, 'gi')
        let replacement = ''
        switch(type) {
          case 'domain':
            replacement = '<span class="border-b-2 border-cyber-amber text-cyber-amber bg-cyber-amber/10 px-0.5">$1</span>'
            break
          case 'urgency':
            replacement = '<span class="bg-[rgba(255,45,85,0.15)] px-0.5">$1</span>'
            break
          case 'credential':
            replacement = '<span class="border-b-2 border-cyber-red font-bold px-0.5">$1</span>'
            break
          case 'link':
            replacement = '<span class="text-cyber-red underline flex-inline items-center gap-1">$1</span>'
            break
          default:
            replacement = '<span>$1</span>'
        }
        highlightedText = highlightedText.replace(regex, replacement)
      } catch (e) {
        // Regex might fail from AI response
      }
    })

    return (
      <div 
        className="font-mono text-sm whitespace-pre-wrap leading-relaxed"
        dangerouslySetInnerHTML={{ __html: highlightedText }}
      />
    )
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.25 }}
      className="w-full px-6 py-6"
    >
      <div className="grid grid-cols-1 lg:grid-cols-10 gap-6">
        
        {/* Left Column - Input */}
        <div className="col-span-1 lg:col-span-6 relative">
          
          <ScanAnimation isVisible={isScanning} onComplete={handleScanComplete} />
          
          <GlassCard glow="none" className="p-0 h-full flex flex-col min-h-[600px]">
            {/* Tabs */}
            <div className="flex overflow-x-auto border-b border-cyber-border/50 bg-cyber-surface/50 scrollbar-hide">
              {(['paste', 'upload', 'sample'] as const).map(tab => (
                <button
                  key={tab}
                  onClick={() => { setActiveTab(tab); setHasScanned(false) }}
                  className={`px-4 sm:px-6 py-3 font-mono text-[10px] sm:text-xs tracking-widest uppercase transition-colors whitespace-nowrap ${
                    activeTab === tab 
                      ? 'text-cyber-blue border-b-2 border-cyber-blue bg-cyber-blue/5' 
                      : 'text-cyber-muted hover:text-cyber-text'
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>

            <div className="p-4 sm:p-6 flex-1 flex flex-col">
              
              {activeTab === 'sample' && !hasScanned && (
                <div className="mb-4">
                  <label className="font-mono text-xs text-cyber-muted mb-2 block">Select Sample Case</label>
                  <select 
                    value={selectedSample}
                    onChange={(e) => setSelectedSample(e.target.value)}
                    className="w-full bg-cyber-bg border border-cyber-border rounded px-3 py-2 text-cyber-text font-sans text-sm focus:outline-none focus:border-cyber-blue"
                  >
                    {sampleEmails.map(e => (
                      <option key={e.id} value={e.id}>{e.label}</option>
                    ))}
                  </select>
                </div>
              )}

              {hasScanned ? (
                <div className="flex-1 overflow-y-auto custom-scrollbar bg-cyber-bg/50 p-4 rounded border border-cyber-border/30">
                  <div className="mb-4 border-b border-cyber-border/30 pb-4">
                    <div className="font-sans font-bold text-base sm:text-lg text-cyber-text">{activeEmail?.subject}</div>
                    <div className="text-xs sm:text-sm font-sans text-cyber-muted mt-1 break-words">
                      From: {activeEmail?.senderName} &lt;<span className="text-cyber-text">{activeEmail?.senderEmail}</span>&gt;
                    </div>
                  </div>
                  {renderHighlightedBody()}
                  <button 
                    onClick={() => setHasScanned(false)}
                    className="mt-6 px-4 py-2 border border-cyber-border text-cyber-muted hover:text-cyber-text text-xs sm:text-sm font-mono rounded transition-colors w-full sm:w-auto"
                  >
                    [ EDIT / RE-ANALYZE ]
                  </button>
                </div>
              ) : (
                <textarea
                  value={activeTab === 'sample' ? activeEmail?.body : inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  placeholder="Paste suspicious email content here..."
                  className="w-full flex-1 bg-cyber-bg/50 border border-cyber-border/50 rounded p-4 font-mono text-xs sm:text-sm text-cyber-text focus:outline-none focus:border-cyber-blue resize-none custom-scrollbar min-h-[200px]"
                />
              )}
              
              {!hasScanned && (
                <button
                  onClick={handleScan}
                  disabled={isScanning || (!inputText && activeTab !== 'sample')}
                  className="w-full mt-4 py-3 bg-cyber-red/10 border border-cyber-red text-cyber-red font-mono font-bold tracking-widest uppercase rounded hover:bg-cyber-red/20 transition-all hover:shadow-[0_0_15px_rgba(255,45,85,0.4)] flex items-center justify-center gap-2 disabled:opacity-50 text-xs sm:text-sm"
                >
                  <ShieldAlert size={18} />
                  {isScanning ? 'ANALYZING THREAT...' : 'Analyze Threat'}
                </button>
              )}
              {error && (
                <div className="mt-4 p-3 bg-cyber-red/20 text-cyber-red text-xs sm:text-sm font-mono border border-cyber-red/30 rounded text-center">
                  Error: {error}
                </div>
              )}
            </div>
          </GlassCard>
        </div>

        {/* Right Column - Results */}
        <div className="col-span-1 lg:col-span-4 flex flex-col gap-6">
          
          <GlassCard glow={hasScanned ? (activeEmail.score >= 85 ? 'red' : 'none') : 'none'} className="p-5 flex flex-col items-center justify-center min-h-[220px]">
            {hasScanned ? (
              <GaugeChart score={activeEmail.score} />
            ) : (
              <div className="text-cyber-muted font-mono text-xs flex flex-col items-center opacity-50">
                <ShieldAlert size={48} className="mb-2" />
                AWAITING INPUT
              </div>
            )}
          </GlassCard>

          <GlassCard glow="none" className="p-5 min-h-[300px]">
             <h2 className="font-mono text-xs uppercase tracking-widest text-cyber-muted mb-4">Threat Radar</h2>
             {hasScanned ? (
               <RadarChart data={activeEmail.radarData} />
             ) : (
               <div className="h-full flex items-center justify-center opacity-10">
                 <div className="w-48 h-48 rounded-full border border-cyber-muted border-dashed flex items-center justify-center">
                   <div className="w-32 h-32 rounded-full border border-cyber-muted border-dashed" />
                 </div>
               </div>
             )}
          </GlassCard>

          {hasScanned && activeEmail.findings.length > 0 && (
            <GlassCard glow="none" className="p-5">
              <h2 className="font-mono text-xs uppercase tracking-widest text-cyber-muted mb-4 flex items-center gap-2">
                <AlertTriangle size={14} className="text-cyber-amber" />
                Detection Findings
              </h2>
              <div className="max-h-[280px] overflow-y-auto custom-scrollbar pr-2 flex flex-col gap-4">
                {activeEmail.findings.map((finding, i) => (
                  <motion.div 
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.15 }}
                    key={finding.id} 
                    className="border-l-2 border-cyber-border pl-3 pb-2"
                  >
                    <div className="flex items-center gap-2 mb-1">
                      <ThreatBadge severity={finding.severity} />
                      <span className="font-sans font-bold text-sm text-cyber-text">{finding.title}</span>
                    </div>
                    <div className="text-sm font-sans text-cyber-muted leading-snug mb-2">
                      {finding.explanation}
                    </div>
                    {finding.excerpt && (
                      <div className="font-mono text-[11px] text-cyber-amber bg-cyber-surface px-2 py-1 border border-cyber-border/30 rounded inline-block">
                        "{finding.excerpt}"
                      </div>
                    )}
                  </motion.div>
                ))}
              </div>
            </GlassCard>
          )}

        </div>

      </div>
    </motion.div>
  )
}
