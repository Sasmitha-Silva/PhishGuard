'use client'

import { useRef, useEffect } from 'react'
import * as d3 from 'd3'
import AnimatedCounter from '../ui/AnimatedCounter'

export default function GaugeChart({ score }: { score: number }) {
  const svgRef = useRef<SVGSVGElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!svgRef.current) return

    d3.select(svgRef.current).selectAll('*').remove()

    const observer = new ResizeObserver(entries => {
      if (entries.length) {
        const { width } = entries[0].contentRect
        renderChart(width)
      }
    })
    
    if (containerRef.current) observer.observe(containerRef.current)

    function renderChart(width: number) {
      const height = 180
      const margin = 20
      const radius = Math.min(width, height) - margin

      const svg = d3.select(svgRef.current)
        .attr('width', width)
        .attr('height', height)
        .append('g')
        .attr('transform', `translate(${width / 2},${height - margin})`)

      const arcGen = d3.arc<any>()
        .innerRadius(radius - 20)
        .outerRadius(radius)
        .cornerRadius(2)
      
      const sections = [
        { start: 0, end: 30, color: '#00ff88' },
        { start: 30, end: 60, color: '#ffaa00' },
        { start: 60, end: 85, color: '#ff2d55' },
        { start: 85, end: 100, color: '#ff0033' },
      ]

      const scale = d3.scaleLinear().domain([0, 100]).range([-Math.PI / 2, Math.PI / 2])

      // Draw arcs
      sections.forEach(sec => {
        svg.append('path')
          .datum({ startAngle: scale(sec.start), endAngle: scale(sec.end) })
          .attr('d', arcGen)
          .attr('fill', sec.color)
          .attr('opacity', 0.2)
      })

      // Fill arc up to score
      const scoreArc = svg.append('path')
        .datum({ startAngle: scale(0), endAngle: scale(0) })
        .attr('d', arcGen)
        .attr('fill', d => {
          if (score < 30) return '#00ff88'
          if (score < 60) return '#ffaa00'
          if (score < 85) return '#ff2d55'
          return '#ff0033'
        })
        .transition()
        .duration(1500)
        .ease(d3.easeCubicOut)
        .attrTween('d', function(d) {
          const i = d3.interpolate(d.endAngle, scale(score))
          return function(t) {
            d.endAngle = i(t)
            return arcGen(d) as string
          }
        })

      // Needle
      const needleAngle = scale(score)
      const needleLength = radius - 30

      svg.append('line')
        .attr('x1', 0)
        .attr('y1', 0)
        .attr('x2', 0)
        .attr('y2', -needleLength)
        .attr('stroke', '#fff')
        .attr('stroke-width', 2)
        .attr('stroke-linecap', 'round')
        .attr('transform', `rotate(-90)`)
        .transition()
        .duration(1500)
        .ease(d3.easeCubicOut)
        .attr('transform', `rotate(${(needleAngle * 180) / Math.PI})`)

      svg.append('circle')
        .attr('cx', 0)
        .attr('cy', 0)
        .attr('r', 6)
        .attr('fill', '#fff')

    }

    return () => observer.disconnect()
  }, [score])

  const severityText = score >= 85 ? 'CRITICAL RISK' : score >= 60 ? 'HIGH RISK' : score >= 30 ? 'MEDIUM RISK' : 'LOW RISK'
  const severityColor = score >= 85 ? 'text-[#ff0033]' : score >= 60 ? 'text-cyber-red' : score >= 30 ? 'text-cyber-amber' : 'text-cyber-green'

  return (
    <div ref={containerRef} style={{ width: '100%', height: '180px', position: 'relative' }}>
      <svg ref={svgRef} style={{ width: '100%', height: '100%', overflow: 'visible' }} />
      <div className="absolute inset-0 flex flex-col items-center justify-end pb-8 pointer-events-none">
        <AnimatedCounter target={score} className="text-4xl text-cyber-text" />
        <span className={`font-mono text-[10px] font-bold tracking-widest mt-1 ${severityColor}`}>
          {severityText}
        </span>
      </div>
    </div>
  )
}
