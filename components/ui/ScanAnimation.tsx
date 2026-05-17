'use client'

import { motion, AnimatePresence } from 'framer-motion'
import { useEffect, useState } from 'react'
import { ShieldAlert } from 'lucide-react'

interface ScanAnimationProps {
  isVisible: boolean
  onComplete: () => void
}

const MESSAGES = [
  "Initializing threat engine...",
  "Parsing email headers...",
  "Analyzing sender reputation...",
  "Detecting urgency language...",
  "Scanning redirect chains...",
  "Calculating risk score..."
]

export default function ScanAnimation({ isVisible, onComplete }: ScanAnimationProps) {
  const [progress, setProgress] = useState(0)
  const [msgIndex, setMsgIndex] = useState(0)

  useEffect(() => {
    if (!isVisible) {
      setProgress(0)
      setMsgIndex(0)
      return
    }

    const duration = 2500
    const interval = 50
    const steps = duration / interval
    let currentStep = 0

    const timer = setInterval(() => {
      currentStep++
      setProgress((currentStep / steps) * 100)
      
      const newMsgIndex = Math.floor((currentStep / steps) * MESSAGES.length)
      if (newMsgIndex < MESSAGES.length) {
        setMsgIndex(newMsgIndex)
      }

      if (currentStep >= steps) {
        clearInterval(timer)
        onComplete()
      }
    }, interval)

    return () => clearInterval(timer)
  }, [isVisible, onComplete])

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="absolute inset-0 z-50 bg-cyber-bg/90 backdrop-blur-sm rounded-xl overflow-hidden flex flex-col items-center justify-center border border-cyber-blue/30"
        >
          <div className="scanline" />
          
          <motion.div
            animate={{ scale: [1, 1.1, 1] }}
            transition={{ repeat: Infinity, duration: 1 }}
            className="mb-6"
          >
            <ShieldAlert size={48} className="text-cyber-blue" />
          </motion.div>

          <div className="font-mono text-cyber-blue mb-2 h-6">
            {MESSAGES[msgIndex]}
          </div>

          <div className="w-64 h-2 bg-cyber-surface rounded-full overflow-hidden border border-cyber-border">
            <motion.div 
              className="h-full bg-cyber-blue"
              style={{ width: `${progress}%` }}
            />
          </div>
          
          <div className="font-mono text-xs text-cyber-muted mt-2 tabular-nums">
            {Math.floor(progress)}%
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
