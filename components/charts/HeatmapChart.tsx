'use client'

import { useRef, useEffect } from 'react'
import * as d3 from 'd3'

interface HeatmapData {
  date: string
  count: number
}

export default function HeatmapChart({ data }: { data: HeatmapData[] }) {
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
    
    if (containerRef.current) observer.observe(containerRef.current)

    function renderChart(width: number) {
      const height = 180
      const margin = { top: 20, right: 20, bottom: 20, left: 40 }
      const innerWidth = width - margin.left - margin.right
      const innerHeight = height - margin.top - margin.bottom

      const svgSelection = d3.select(svgRef.current)
      svgSelection.selectAll('*').remove()

      const svg = svgSelection
        .attr('width', width)
        .attr('height', height)
        .append('g')
        .attr('transform', `translate(${margin.left},${margin.top})`)

      const weeks = 12
      const days = 7
      
      const rectSize = Math.min(innerWidth / weeks, innerHeight / days) - 2

      const colorScale = d3.scaleSequential()
        .interpolator(d3.interpolateRgb('#0d1526', '#ff2d55'))
        .domain([0, d3.max(data, d => d.count) || 100])

      // Data is structured as last 84 days, we map it into weeks and days
      const daysArray = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
      
      // Draw day labels
      svg.selectAll('.dayLabel')
        .data(daysArray)
        .enter()
        .append('text')
        .attr('class', 'dayLabel font-mono text-[10px] fill-cyber-muted')
        .attr('x', -10)
        .attr('y', (d, i) => i * (rectSize + 2) + rectSize / 2)
        .attr('text-anchor', 'end')
        .attr('alignment-baseline', 'middle')
        .text((d, i) => i % 2 === 1 ? d : '') // Only show some days

      // Draw rects
      const parsedData = data.map(d => ({
        ...d,
        dateObj: new Date(d.date)
      }))

      // We need to position them based on week and day of week
      // Assuming data is sorted oldest to newest (84 items)
      // Latest is at the end.
      
      // Calculate start date's day of week
      const startDate = parsedData[0].dateObj
      
      svg.selectAll('rect')
        .data(parsedData)
        .enter()
        .append('rect')
        .attr('x', (d, i) => Math.floor(i / days) * (rectSize + 2))
        .attr('y', (d, i) => (i % days) * (rectSize + 2))
        .attr('width', rectSize)
        .attr('height', rectSize)
        .attr('rx', 2)
        .attr('fill', d => colorScale(d.count))
        .style('opacity', 0)
        .on('mouseover', function(event, d) {
          d3.select(this)
            .attr('stroke', '#00d4ff')
            .attr('stroke-width', 1)
          
          if (tooltipRef.current) {
            d3.select(tooltipRef.current)
              .style('display', 'block')
              .style('left', `${event.offsetX + 15}px`)
              .style('top', `${event.offsetY - 20}px`)
              .html(`
                <div class="font-sans text-xs">${d.dateObj.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })}</div>
                <div class="font-mono text-cyber-red mt-1">${d.count} threats</div>
              `)
          }
        })
        .on('mouseout', function() {
          d3.select(this)
            .attr('stroke', 'none')
          if (tooltipRef.current) d3.select(tooltipRef.current).style('display', 'none')
        })
        .transition()
        .duration(500)
        .delay((d, i) => i * 4)
        .style('opacity', 1)

    }

    return () => observer.disconnect()
  }, [data])

  return (
    <div ref={containerRef} style={{ position: 'relative', width: '100%', height: '180px' }}>
      <svg ref={svgRef} style={{ width: '100%', height: '100%', overflow: 'visible' }} />
      <div ref={tooltipRef} className="d3-tooltip" style={{ display: 'none' }} />
    </div>
  )
}
