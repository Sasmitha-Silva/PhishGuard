'use client'

import { useRef, useEffect } from 'react'
import * as d3 from 'd3'

interface DataItem {
  label: string
  value: number
  color: string
}

export default function DonutChart({ data }: { data: DataItem[] }) {
  const svgRef = useRef<SVGSVGElement>(null)
  const tooltipRef = useRef<HTMLDivElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!svgRef.current || !data.length) return

    d3.select(svgRef.current).selectAll('*').remove()

    const observer = new ResizeObserver(entries => {
      if (entries.length) {
        const { width } = entries[0].contentRect
        renderChart(width)
      }
    })
    
    if (containerRef.current) {
      observer.observe(containerRef.current)
    }

    function renderChart(width: number) {
      const height = 300
      const margin = 20
      const radius = Math.min(width, height) / 2 - margin

      const svgSelection = d3.select(svgRef.current)
      svgSelection.selectAll('*').remove()

      const svg = svgSelection
        .attr('width', width)
        .attr('height', height)
        .append('g')
        .attr('transform', `translate(${width / 2},${height / 2})`)

      const pie = d3.pie<DataItem>()
        .value(d => d.value)
        .sort(null)

      const arc = d3.arc<d3.PieArcDatum<DataItem>>()
        .innerRadius(radius * 0.6)
        .outerRadius(radius)
        .padAngle(0.02)
        .cornerRadius(4)

      const arcHover = d3.arc<d3.PieArcDatum<DataItem>>()
        .innerRadius(radius * 0.6)
        .outerRadius(radius * 1.05)
        .padAngle(0.02)
        .cornerRadius(4)

      const total = d3.sum(data, d => d.value)

      // Center text
      svg.append('text')
        .attr('text-anchor', 'middle')
        .attr('dy', '-0.2em')
        .attr('class', 'font-mono text-2xl fill-cyber-text font-bold')
        .text(total.toLocaleString())

      svg.append('text')
        .attr('text-anchor', 'middle')
        .attr('dy', '1.5em')
        .attr('class', 'font-mono text-xs fill-cyber-muted tracking-widest')
        .text('THREATS')

      const arcs = svg.selectAll('path')
        .data(pie(data))
        .enter()
        .append('path')
        .attr('fill', d => d.data.color)
        .attr('stroke', '#0a0f1e')
        .attr('stroke-width', 2)
        .on('mouseover', function(event, d) {
          d3.select(this)
            .transition().duration(200)
            .attr('d', arcHover as any)
          
          if (tooltipRef.current) {
            d3.select(tooltipRef.current)
              .style('display', 'block')
              .style('left', `${event.offsetX + 12}px`)
              .style('top',  `${event.offsetY - 10}px`)
              .html(`<div class="flex items-center gap-2">
                      <div class="w-2 h-2 rounded-full" style="background: ${d.data.color}"></div>
                      <span>${d.data.label}: ${d.data.value} (${Math.round(d.data.value / total * 100)}%)</span>
                    </div>`)
          }
        })
        .on('mouseout', function(event, d) {
          d3.select(this)
            .transition().duration(200)
            .attr('d', arc as any)
          
          if (tooltipRef.current) {
            d3.select(tooltipRef.current).style('display', 'none')
          }
        })

      // Animation
      arcs.transition()
        .duration(1000)
        .attrTween('d', function(d) {
          const i = d3.interpolate({ startAngle: 0, endAngle: 0 }, d)
          return function(t) { return arc(i(t)) as string }
        })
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
