'use client'

import { useEffect, useState, useRef } from 'react'

interface AnimatedCounterProps {
  target: number
  prefix?: string
  suffix?: string
  duration?: number
  className?: string
}

export default function AnimatedCounter({ target, prefix = '', suffix = '', duration = 1500, className = '' }: AnimatedCounterProps) {
  const [count, setCount] = useState(0)
  const countRef = useRef(0)
  const startTime = useRef<number | null>(null)

  useEffect(() => {
    let animationFrameId: number

    const step = (timestamp: number) => {
      if (!startTime.current) startTime.current = timestamp
      const progress = timestamp - startTime.current
      
      // easeOutExpo
      const progressRatio = progress / duration
      const easing = progressRatio === 1 ? 1 : 1 - Math.pow(2, -10 * progressRatio)

      if (progress < duration) {
        setCount(Math.floor(easing * target))
        animationFrameId = requestAnimationFrame(step)
      } else {
        setCount(target)
      }
    }

    animationFrameId = requestAnimationFrame(step)

    return () => cancelAnimationFrame(animationFrameId)
  }, [target, duration])

  return (
    <span className={`font-mono tabular-nums ${className}`}>
      {prefix}{count.toLocaleString()}{suffix}
    </span>
  )
}
