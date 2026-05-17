'use client'

import { useRef, useEffect } from 'react'
import * as d3 from 'd3'

interface RadarData {
  urgency: number
  deception: number
  authority: number
  fear: number
  credentialRisk: number
  techSophistication: number
}

export default function RadarChart({ data }: { data: RadarData }) {
  const svgRef = useRef<SVGSVGElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  const tooltipRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!svgRef.current || !data) return

    d3.select(svgRef.current).selectAll('*').remove()

    const observer = new ResizeObserver(entries => {
      if (entries.length) {
        const { width } = entries[0].contentRect
        renderChart(width)
      }
    })
    
    if (containerRef.current) observer.observe(containerRef.current)

    function renderChart(width: number) {
      const height = 300
      const margin = 40
      const radius = Math.min(width, height) / 2 - margin

      const svg = d3.select(svgRef.current)
        .attr('width', width)
        .attr('height', height)
        .append('g')
        .attr('transform', `translate(${width / 2},${height / 2})`)

      const features = ['urgency', 'deception', 'authority', 'fear', 'credentialRisk', 'techSophistication']
      
      const rScale = d3.scaleLinear().range([0, radius]).domain([0, 100])
      
      // Grid circles
      const ticks = [20, 40, 60, 80, 100]
      ticks.forEach(t => {
        svg.append('circle')
          .attr('cx', 0)
          .attr('cy', 0)
          .attr('r', rScale(t))
          .style('fill', 'none')
          .style('stroke', 'rgba(0, 212, 255, 0.1)')
          .style('stroke-dasharray', '3,3')
      })

      // Axes
      features.forEach((f, i) => {
        const angle = (Math.PI * 2 * i) / features.length - Math.PI / 2
        const line = svg.append('line')
          .attr('x1', 0)
          .attr('y1', 0)
          .attr('x2', rScale(100) * Math.cos(angle))
          .attr('y2', rScale(100) * Math.sin(angle))
          .style('stroke', 'rgba(0, 212, 255, 0.2)')
          .style('stroke-width', 1)

        const label = svg.append('text')
          .attr('x', rScale(120) * Math.cos(angle))
          .attr('y', rScale(120) * Math.sin(angle))
          .attr('text-anchor', 'middle')
          .attr('alignment-baseline', 'middle')
          .text(f.replace(/([A-Z])/g, ' $1').toUpperCase())
          .attr('class', 'font-mono text-[10px] fill-cyber-muted')
      })

      // Path
      const lineGenerator = d3.lineRadial<number>()
        .angle((d, i) => (Math.PI * 2 * i) / features.length)
        .radius(d => rScale(d))
        .curve(d3.curveLinearClosed)
      
      // Animate path from center
      const dataValues = features.map(f => (data as any)[f])
      
      svg.append('path')
        .datum(dataValues)
        .attr('d', lineGenerator(features.map(() => 0)))
        .style('fill', 'rgba(255, 45, 85, 0.15)')
        .style('stroke', '#ff2d55')
        .style('stroke-width', 2)
        .transition()
        .duration(1000)
        .ease(d3.easeCubicOut)
        .attr('d', lineGenerator(dataValues))

      // Dots
      svg.selectAll('.radarCircle')
        .data(dataValues)
        .enter()
        .append('circle')
        .attr('class', 'radarCircle')
        .attr('r', 4)
        .attr('cx', 0)
        .attr('cy', 0)
        .style('fill', '#ff2d55')
        .style('fill-opacity', 0.8)
        .on('mouseover', function(event, d) {
          d3.select(this).attr('r', 6).style('fill', '#fff')
          if (tooltipRef.current) {
            d3.select(tooltipRef.current)
              .style('display', 'block')
              .style('left', `${event.offsetX + 15}px`)
              .style('top', `${event.offsetY - 20}px`)
              .html(`
                <div class="font-mono text-xs text-cyber-text">Score: ${d}</div>
              `)
          }
        })
        .on('mouseout', function() {
          d3.select(this).attr('r', 4).style('fill', '#ff2d55')
          if (tooltipRef.current) d3.select(tooltipRef.current).style('display', 'none')
        })
        .transition()
        .duration(1000)
        .ease(d3.easeCubicOut)
        .attr('cx', (d, i) => rScale(d) * Math.cos((Math.PI * 2 * i) / features.length - Math.PI / 2))
        .attr('cy', (d, i) => rScale(d) * Math.sin((Math.PI * 2 * i) / features.length - Math.PI / 2))

    }

    return () => observer.disconnect()
  }, [data])

  return (
    <div ref={containerRef} style={{ position: 'relative', width: '100%', height: '300px' }}>
      <svg ref={svgRef} style={{ width: '100%', height: '100%', overflow: 'visible' }} />
      <div ref={tooltipRef} className="d3-tooltip" style={{ display: 'none' }} />
    </div>
  )
}
