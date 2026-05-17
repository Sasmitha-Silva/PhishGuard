'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Check, X, ShieldAlert, ArrowRight } from 'lucide-react'
import GlassCard from '../../components/ui/GlassCard'
import { inboxEmails, InboxEmail } from '../../lib/mockData'
import GaugeChart from '../../components/charts/GaugeChart'

export default function AwarenessSim() {
  const [sessionEmails] = useState(inboxEmails)
  const [currentIndex, setCurrentIndex] = useState(0)
  const [score, setScore] = useState(0)
  const [analyzed, setAnalyzed] = useState(0)
  const [feedback, setFeedback] = useState<'correct' | 'incorrect' | null>(null)
  const [history, setHistory] = useState<('correct'|'incorrect')[]>([])
  
  const currentEmail = sessionEmails[currentIndex]

  const handleDecision = (markPhishing: boolean) => {
    if (feedback !== null) return
    
    const isCorrect = markPhishing === currentEmail.isPhishing
    
    if (isCorrect) {
      setScore(s => s + 1)
      setFeedback('correct')
      setHistory(h => [...h, 'correct'])
    } else {
      setFeedback('incorrect')
      setHistory(h => [...h, 'incorrect'])
    }
    
    setAnalyzed(a => a + 1)
  }

  const nextEmail = () => {
    setFeedback(null)
    if (currentIndex < sessionEmails.length - 1) {
      setCurrentIndex(i => i + 1)
    } else {
      // Session end
    }
  }

  const isComplete = analyzed === sessionEmails.length

  if (isComplete) {
    return (
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="w-full px-6 py-6 h-[calc(100vh-3.5rem)] flex items-center justify-center">
        <GlassCard glow="blue" className="p-10 max-w-2xl w-full text-center">
          <ShieldAlert size={64} className="text-cyber-blue mx-auto mb-6" />
          <h1 className="font-mono text-3xl text-cyber-text mb-2 tracking-widest uppercase">Simulation Complete</h1>
          <p className="font-sans text-cyber-muted mb-8">You have completed the phishing awareness session.</p>
          
          <div className="flex justify-center mb-8">
            <GaugeChart score={Math.round((score / sessionEmails.length) * 100)} />
          </div>
          
          <div className="grid grid-cols-3 gap-6 mb-8 text-left">
            <div className="bg-cyber-bg/50 p-4 border border-cyber-border rounded">
              <div className="text-cyber-muted text-xs font-mono uppercase">Analyzed</div>
              <div className="text-2xl text-cyber-text font-mono">{sessionEmails.length}</div>
            </div>
            <div className="bg-cyber-green/10 p-4 border border-cyber-green/30 rounded">
              <div className="text-cyber-green text-xs font-mono uppercase">Correct</div>
              <div className="text-2xl text-cyber-green font-mono">{score}</div>
            </div>
            <div className="bg-cyber-red/10 p-4 border border-cyber-red/30 rounded">
              <div className="text-cyber-red text-xs font-mono uppercase">Missed</div>
              <div className="text-2xl text-cyber-red font-mono">{sessionEmails.length - score}</div>
            </div>
          </div>

          <div className="bg-cyber-surface border border-cyber-border p-4 rounded text-left mb-8">
            <h3 className="font-mono text-sm text-cyber-text mb-2">Behavioral Insight</h3>
            <p className="font-sans text-sm text-cyber-muted">
              {score === sessionEmails.length 
                ? "Excellent job. You successfully identified all phishing attempts and verified legitimate communications."
                : "You tend to miss authority-based phishing emails. Focus on verifying sender domains independently before taking action."
              }
            </p>
          </div>

          <button onClick={() => window.location.reload()} className="px-6 py-2 bg-cyber-blue text-[#0a0f1e] font-mono font-bold tracking-widest uppercase rounded hover:bg-white transition-colors">
            Start New Session
          </button>
        </GlassCard>
      </motion.div>
    )
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.25 }}
      className="w-full px-6 py-6 h-[calc(100vh-3.5rem)]"
    >
      <div className="grid grid-cols-1 lg:grid-cols-10 gap-6 h-full">
        
        {/* Left: Inbox */}
        <GlassCard glow="none" className="col-span-1 lg:col-span-3 p-0 flex flex-col h-full min-h-[300px] lg:min-h-0 overflow-hidden">
          <div className="p-4 border-b border-cyber-border/50 bg-cyber-surface/50 font-mono text-xs text-cyber-text tracking-widest">
            INBOX ({sessionEmails.length})
          </div>
          <div className="flex-1 overflow-y-auto custom-scrollbar">
            {sessionEmails.map((email, idx) => (
              <div 
                key={email.id} 
                className={`p-3 border-b border-cyber-border/30 cursor-default ${idx === currentIndex ? 'bg-cyber-blue/5 border-l-4 border-l-cyber-blue' : 'hover:bg-cyber-surface/30 border-l-4 border-l-transparent'} ${idx < currentIndex ? 'opacity-50' : ''}`}
              >
                <div className="flex justify-between items-start mb-1">
                  <div className={`font-sans text-sm ${idx >= currentIndex ? 'font-bold text-cyber-text' : 'text-cyber-muted'}`}>
                    {email.fromName}
                  </div>
                  <div className="font-mono text-[10px] text-cyber-muted">{email.timestamp}</div>
                </div>
                <div className={`font-sans text-sm mb-1 truncate ${idx >= currentIndex ? 'font-bold text-cyber-text' : 'text-cyber-muted'}`}>
                  {email.subject}
                </div>
                <div className="font-sans text-xs text-cyber-muted truncate">
                  {email.preview}
                </div>
              </div>
            ))}
          </div>
          <div className="p-3 border-t border-cyber-border/50 bg-cyber-surface/50 font-mono text-xs text-cyber-muted flex justify-between">
            <span>Session: {analyzed}/{sessionEmails.length}</span>
            <span>Score: {score}/{analyzed}</span>
          </div>
        </GlassCard>

        {/* Center: Email Preview */}
        <GlassCard glow="none" className="col-span-1 lg:col-span-4 p-0 flex flex-col h-full min-h-[400px] lg:min-h-0 relative overflow-hidden bg-[#e2e8f0]">
          
          <div className="p-4 border-b border-gray-300 bg-white shrink-0 text-black">
            <div className="flex gap-2 mb-1">
              <span className="font-bold w-12 text-gray-500 text-sm text-right">From:</span>
              <span className="font-bold text-sm">{currentEmail.fromName} &lt;<span className="text-blue-600 font-normal">{currentEmail.from}</span>&gt;</span>
            </div>
            <div className="flex gap-2 mb-1">
              <span className="font-bold w-12 text-gray-500 text-sm text-right">To:</span>
              <span className="text-sm">you@company.com</span>
            </div>
            <div className="flex gap-2 mb-1">
              <span className="font-bold w-12 text-gray-500 text-sm text-right">Date:</span>
              <span className="text-sm">Today at {currentEmail.timestamp}</span>
            </div>
            <div className="flex gap-2 mt-4">
              <span className="font-bold w-12 text-gray-500 text-sm text-right">Subject:</span>
              <span className="font-bold text-sm">{currentEmail.subject}</span>
            </div>
          </div>
          
          <div className="p-6 bg-white flex-1 overflow-y-auto text-black font-sans text-sm leading-relaxed whitespace-pre-wrap">
            {currentEmail.body}
          </div>

          <div className="p-4 bg-gray-100 border-t border-gray-300 flex gap-4 shrink-0">
            <button 
              onClick={() => handleDecision(false)}
              disabled={feedback !== null}
              className="flex-1 py-3 bg-green-600 hover:bg-green-700 text-white font-bold rounded flex items-center justify-center gap-2 disabled:opacity-50 transition-colors"
            >
              <Check size={18} /> MARK AS LEGITIMATE
            </button>
            <button 
              onClick={() => handleDecision(true)}
              disabled={feedback !== null}
              className="flex-1 py-3 bg-red-600 hover:bg-red-700 text-white font-bold rounded flex items-center justify-center gap-2 disabled:opacity-50 transition-colors"
            >
              <ShieldAlert size={18} /> REPORT AS PHISHING
            </button>
          </div>

          <AnimatePresence>
            {feedback && (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className={`absolute inset-0 z-10 p-8 flex flex-col justify-center items-center backdrop-blur-sm ${feedback === 'correct' ? 'bg-cyber-green/90' : 'bg-cyber-red/90'}`}
              >
                <div className="bg-[#0a0f1e] p-8 rounded-xl border border-white/20 shadow-2xl max-w-md w-full">
                  <div className="flex items-center gap-3 mb-4">
                    {feedback === 'correct' ? <Check size={32} className="text-cyber-green" /> : <X size={32} className="text-cyber-red" />}
                    <h2 className={`font-mono text-xl font-bold uppercase tracking-widest ${feedback === 'correct' ? 'text-cyber-green' : 'text-cyber-red'}`}>
                      {feedback === 'correct' ? 'CORRECT!' : 'INCORRECT'}
                    </h2>
                  </div>
                  
                  <p className="font-sans text-lg text-white mb-6">
                    This was <span className="font-bold">{currentEmail.isPhishing ? 'a phishing attempt' : 'a legitimate email'}</span>.
                  </p>

                  <div className="bg-white/5 p-4 rounded mb-6 text-sm">
                    {currentEmail.isPhishing ? (
                      <>
                        <h4 className="font-mono text-cyber-amber mb-2">KEY SIGNALS:</h4>
                        <ul className="list-disc pl-4 text-cyber-text space-y-1">
                          {currentEmail.missedSignals.map((sig, i) => (
                            <li key={i}>{sig}</li>
                          ))}
                        </ul>
                      </>
                    ) : (
                      <p className="text-cyber-text">{currentEmail.explanation}</p>
                    )}
                  </div>

                  <button 
                    onClick={nextEmail}
                    className="w-full py-3 bg-white/10 hover:bg-white/20 border border-white/30 text-white font-mono rounded flex justify-center items-center gap-2 transition-colors"
                  >
                    CONTINUE <ArrowRight size={18} />
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </GlassCard>

        {/* Right: Score Panel */}
        <GlassCard glow="none" className="col-span-1 lg:col-span-3 p-5 flex flex-col">
          <h2 className="font-mono text-xs uppercase tracking-widest text-cyber-muted mb-6">Session Progress</h2>
          
          <div className="flex justify-between font-mono text-sm mb-2">
            <span className="text-cyber-muted">Analyzed:</span>
            <span className="text-cyber-text">{analyzed} / {sessionEmails.length}</span>
          </div>
          <div className="flex justify-between font-mono text-sm mb-2">
            <span className="text-cyber-muted">Correct:</span>
            <span className="text-cyber-green">{score}</span>
          </div>
          <div className="flex justify-between font-mono text-sm mb-8">
            <span className="text-cyber-muted">Incorrect:</span>
            <span className="text-cyber-red">{analyzed - score}</span>
          </div>

          <div className="flex justify-center mb-8">
            <div className="w-32 h-32 relative">
               <svg viewBox="0 0 36 36" className="w-full h-full transform -rotate-90">
                 <path d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="rgba(0,212,255,0.1)" strokeWidth="3" />
                 <path d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="#00d4ff" strokeWidth="3" strokeDasharray={`${analyzed > 0 ? (score / analyzed) * 100 : 0}, 100`} />
               </svg>
               <div className="absolute inset-0 flex flex-col items-center justify-center">
                 <span className="font-mono text-xl text-cyber-text">{analyzed > 0 ? Math.round((score / analyzed) * 100) : 0}%</span>
                 <span className="font-mono text-[8px] text-cyber-muted uppercase">Accuracy</span>
               </div>
            </div>
          </div>

          <div className="mb-8">
            <div className="font-mono text-xs text-cyber-muted uppercase mb-2">Current Streak</div>
            <div className="flex gap-2">
              {history.map((h, i) => (
                <div key={i} className={`flex items-center justify-center w-6 h-6 rounded-full text-xs font-bold ${h === 'correct' ? 'bg-cyber-green text-[#0a0f1e]' : 'bg-cyber-red text-white'}`}>
                  {h === 'correct' ? '✓' : '✗'}
                </div>
              ))}
              {Array.from({ length: Math.max(0, 5 - history.length) }).map((_, i) => (
                <div key={`empty-${i}`} className="w-6 h-6 rounded-full border border-cyber-border/50 bg-cyber-surface"></div>
              ))}
            </div>
          </div>

          <div className="mt-auto">
             <div className="font-mono text-xs text-cyber-muted mb-1">AVG DECISION TIME</div>
             <div className="font-mono text-xl text-cyber-text mb-4">4.2s</div>
             
             <div className="font-mono text-xs text-cyber-muted mb-1">DIFFICULTY</div>
             <div className="font-mono text-sm text-cyber-amber">MEDIUM → HARD</div>
          </div>
        </GlassCard>

      </div>
    </motion.div>
  )
}
