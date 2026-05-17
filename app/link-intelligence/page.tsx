'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Search, Link as LinkIcon, ExternalLink } from 'lucide-react'
import GlassCard from '../../components/ui/GlassCard'
import ForceGraph from '../../components/charts/ForceGraph'
import ThreatBadge from '../../components/ui/ThreatBadge'
import { redirectChains } from '../../lib/mockData'

export default function LinkIntelligence() {
  const [urlInput, setUrlInput] = useState('')
  const [activeChain, setActiveChain] = useState<any>(redirectChains[0])
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null)
  const [isTracing, setIsTracing] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const selectedNode = activeChain.nodes.find((n: any) => n.id === selectedNodeId)

  const handleTrace = async () => {
    if (!urlInput) return
    setIsTracing(true)
    setError(null)
    
    try {
      const res = await fetch('/api/analyze-link', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: urlInput })
      })
      
      const data = await res.json()
      
      if (!res.ok) throw new Error(data.error || 'Failed to trace')
      
      setActiveChain(data)
      setSelectedNodeId(null)
    } catch (err: any) {
      setError(err.message)
      // Fallback to mock on error just so UI doesn't break
      const chain = redirectChains.find(c => urlInput.includes(c.label)) || redirectChains[0]
      setActiveChain(chain)
    } finally {
      setIsTracing(false)
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.25 }}
      className="w-full px-6 py-6 h-[calc(100vh-3.5rem)] flex flex-col"
    >
      {/* Input Area */}
      <GlassCard glow="none" className="p-4 mb-6 shrink-0">
        <div className="flex gap-4">
          <div className="relative flex-1">
            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
              <LinkIcon size={18} className="text-cyber-blue" />
            </div>
            <input 
              type="text" 
              value={urlInput}
              onChange={(e) => setUrlInput(e.target.value)}
              placeholder="Enter URL to trace — e.g. https://bit.ly/3xR7q"
              className="w-full bg-cyber-bg/50 border border-cyber-border rounded-lg pl-12 pr-4 py-3 font-mono text-sm text-cyber-text focus:outline-none focus:border-cyber-blue focus:shadow-[0_0_15px_rgba(0,212,255,0.2)] transition-all"
            />
          </div>
          <button 
            onClick={handleTrace}
            disabled={isTracing}
            className="bg-cyber-blue/10 border border-cyber-blue text-cyber-blue px-8 font-mono font-bold tracking-widest rounded-lg hover:bg-cyber-blue/20 transition-all hover:shadow-[0_0_15px_rgba(0,212,255,0.3)] flex items-center gap-2 disabled:opacity-50"
          >
            <Search size={18} />
            {isTracing ? 'TRACING...' : 'TRACE LINK'}
          </button>
        </div>
        
        <div className="flex items-center gap-3 mt-4 text-xs font-mono">
          <span className="text-cyber-muted">EXAMPLE TARGETS:</span>
          {redirectChains.map(chain => (
            <button 
              key={chain.id}
              onClick={() => { setUrlInput(`https://${chain.label}`); setActiveChain(chain); setSelectedNodeId(null) }}
              className="px-3 py-1 bg-cyber-surface border border-cyber-border/50 text-cyber-text rounded hover:border-cyber-blue hover:text-cyber-blue transition-colors"
            >
              {chain.label}
            </button>
          ))}
        </div>
      </GlassCard>

      {/* Main Content Area */}
      <div className="flex flex-col lg:flex-row gap-6 flex-1 min-h-[500px]">
        
        {/* Graph Area */}
        <GlassCard glow="none" className="flex-1 overflow-hidden relative min-h-[400px]">
          <div className="absolute top-4 left-4 z-10 font-mono text-xs text-cyber-muted tracking-widest uppercase">
            Redirect Graph
          </div>
          
          <div className="absolute bottom-4 left-4 z-10 bg-cyber-surface/80 p-3 rounded border border-cyber-border backdrop-blur-sm flex flex-col gap-2 font-mono text-xs">
            <div className="flex items-center gap-2"><div className="w-3 h-3 rounded-full bg-cyber-blue"></div><span className="text-cyber-text">Origin</span></div>
            <div className="flex items-center gap-2"><div className="w-3 h-3 rounded-full bg-cyber-amber"></div><span className="text-cyber-text">Redirect</span></div>
            <div className="flex items-center gap-2"><div className="w-3 h-3 rounded-full bg-cyber-purple"></div><span className="text-cyber-text">Tracker</span></div>
            <div className="flex items-center gap-2"><div className="w-3 h-3 rounded-full bg-cyber-red animate-glow-red"></div><span className="text-cyber-text">Malicious</span></div>
            <div className="flex items-center gap-2"><div className="w-3 h-3 rounded-full bg-cyber-green"></div><span className="text-cyber-text">Clean</span></div>
          </div>

          <ForceGraph data={activeChain} onNodeClick={setSelectedNodeId} />
        </GlassCard>

        {/* Info Panel */}
        <AnimatePresence>
          {selectedNode && (
            <motion.div 
              initial={{ width: 0, opacity: 0 }}
              animate={{ width: typeof window !== 'undefined' && window.innerWidth < 1024 ? '100%' : '384px', opacity: 1 }}
              exit={{ width: 0, opacity: 0 }}
              className="shrink-0 w-full lg:w-96"
            >
              <GlassCard glow={selectedNode.malicious ? 'red' : 'none'} className="h-full p-0 flex flex-col overflow-hidden">
                
                <div className="p-5 border-b border-cyber-border/50 bg-cyber-surface/50">
                  <div className="flex items-start justify-between mb-2">
                    <h3 className="font-mono text-sm text-cyber-text font-bold truncate pr-4" title={selectedNode.domain}>
                      {selectedNode.domain}
                    </h3>
                    <a href="#" className="text-cyber-muted hover:text-cyber-blue shrink-0">
                      <ExternalLink size={14} />
                    </a>
                  </div>
                  
                  {selectedNode.malicious ? (
                    <div className="flex items-center gap-2 text-cyber-red font-mono text-xs font-bold bg-cyber-red/10 px-2 py-1 rounded inline-flex border border-cyber-red/30">
                      <div className="w-2 h-2 rounded-full bg-cyber-red live-dot"></div>
                      MALICIOUS
                    </div>
                  ) : (
                    <div className="flex items-center gap-2 text-cyber-green font-mono text-xs font-bold bg-cyber-green/10 px-2 py-1 rounded inline-flex border border-cyber-green/30">
                      <div className="w-2 h-2 rounded-full bg-cyber-green"></div>
                      CLEAN
                    </div>
                  )}
                </div>

                <div className="p-5 flex-1 overflow-y-auto custom-scrollbar font-mono text-xs">
                  
                  <div className="grid grid-cols-[100px_1fr] gap-y-3 gap-x-2 mb-6">
                    <div className="text-cyber-muted">Type:</div>
                    <div className="text-cyber-text capitalize">{selectedNode.type}</div>
                    
                    <div className="text-cyber-muted">Registered:</div>
                    <div className="text-cyber-text">{selectedNode.registeredDaysAgo} days ago</div>
                    
                    <div className="text-cyber-muted">SSL:</div>
                    <div className={`${selectedNode.ssl === 'self-signed' || selectedNode.ssl === 'none' ? 'text-cyber-amber' : 'text-cyber-green'}`}>
                      {selectedNode.ssl.toUpperCase()} {selectedNode.ssl === 'self-signed' && '(suspicious)'}
                    </div>
                    
                    <div className="text-cyber-muted">IP:</div>
                    <div className="text-cyber-blue hover:underline cursor-pointer">{selectedNode.ip}</div>
                    
                    <div className="text-cyber-muted">Country:</div>
                    <div className="text-cyber-text">{selectedNode.country}</div>
                    
                    <div className="text-cyber-muted">Hosting:</div>
                    <div className="text-cyber-text">{selectedNode.hosting}</div>
                    
                    {selectedNode.typosquats && (
                      <>
                        <div className="text-cyber-muted">Typosquatting:</div>
                        <div className="text-cyber-red">{selectedNode.typosquats}</div>
                      </>
                    )}
                  </div>

                  <div className="mb-6">
                    <div className="text-cyber-muted mb-1 flex justify-between">
                      <span>Reputation Score</span>
                      <span className={selectedNode.reputationScore < 20 ? 'text-cyber-red font-bold' : 'text-cyber-green'}>{selectedNode.reputationScore} / 100</span>
                    </div>
                    <div className="w-full h-2 bg-cyber-surface rounded overflow-hidden">
                      <div 
                        className={`h-full ${selectedNode.reputationScore < 20 ? 'bg-cyber-red' : selectedNode.reputationScore < 50 ? 'bg-cyber-amber' : 'bg-cyber-green'}`} 
                        style={{ width: `${selectedNode.reputationScore}%` }}
                      />
                    </div>
                  </div>

                  <div className="border-t border-cyber-border/50 pt-4">
                    <div className="text-cyber-muted tracking-widest uppercase mb-3">URL Analysis</div>
                    
                    <div className="grid grid-cols-[80px_1fr] gap-y-2">
                      <div className="text-cyber-muted">Protocol:</div>
                      <div><span className="bg-cyber-surface text-cyber-text px-1.5 py-0.5 rounded border border-cyber-border">https</span></div>
                      
                      <div className="text-cyber-muted">Domain:</div>
                      <div>
                        <span className={`px-1.5 py-0.5 rounded border ${selectedNode.malicious ? 'bg-cyber-red/10 text-cyber-red border-cyber-red/50' : 'bg-cyber-surface text-cyber-text border-cyber-border'}`}>
                          {selectedNode.domain.split('.')[0]}
                        </span>
                      </div>
                      
                      <div className="text-cyber-muted">TLD:</div>
                      <div><span className="bg-cyber-surface text-cyber-amber px-1.5 py-0.5 rounded border border-cyber-border">.{selectedNode.domain.split('.').slice(1).join('.')}</span></div>
                    </div>
                    
                    <div className="mt-4 break-all text-cyber-text bg-cyber-bg p-2 border border-cyber-border rounded">
                      {selectedNode.url}
                    </div>
                  </div>

                </div>
              </GlassCard>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

    </motion.div>
  )
}
