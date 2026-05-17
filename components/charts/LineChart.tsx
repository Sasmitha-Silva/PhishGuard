'use client'

import { useRef, useEffect } from 'react'
import * as d3 from 'd3'

interface LineData {
  date: string
  detected: number
  blocked: number
}

export default function LineChart({ data }: { data: LineData[] }) {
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
      const height = 300
      const margin = { top: 20, right: 30, bottom: 30, left: 40 }
      const innerWidth = width - margin.left - margin.right
      const innerHeight = height - margin.top - margin.bottom

      const svgSelection = d3.select(svgRef.current)
      svgSelection.selectAll('*').remove()

      const svg = svgSelection
        .attr('width', width)
        .attr('height', height)
        .append('g')
        .attr('transform', `translate(${margin.left},${margin.top})`)

      const parsedData = data.map(d => ({
        ...d,
        dateObj: new Date(d.date)
      }))

      const x = d3.scaleTime()
        .domain(d3.extent(parsedData, d => d.dateObj) as [Date, Date])
        .range([0, innerWidth])

      const y = d3.scaleLinear()
        .domain([0, d3.max(parsedData, d => Math.max(d.detected, d.blocked)) as number * 1.1])
        .range([innerHeight, 0])

      // Grid lines
      const yAxisGrid = d3.axisLeft(y).tickSize(-innerWidth).tickFormat(() => '')
      svg.append('g')
        .attr('class', 'text-[rgba(0,212,255,0.08)]')
        .call(yAxisGrid)
        .select('.domain').remove()

      // Axes
      svg.append('g')
        .attr('transform', `translate(0,${innerHeight})`)
        .call(d3.axisBottom(x).ticks(5).tickSize(0).tickPadding(10))
        .attr('class', 'text-cyber-muted font-mono text-[10px]')
        .select('.domain').remove()

      svg.append('g')
        .call(d3.axisLeft(y).ticks(5).tickSize(0).tickPadding(10))
        .attr('class', 'text-cyber-muted font-mono text-[10px]')
        .select('.domain').remove()

      // Line generators
      const lineDetected = d3.line<any>()
        .x(d => x(d.dateObj))
        .y(d => y(d.detected))
        .curve(d3.curveMonotoneX)

      const lineBlocked = d3.line<any>()
        .x(d => x(d.dateObj))
        .y(d => y(d.blocked))
        .curve(d3.curveMonotoneX)

      // Draw lines
      const pathDetected = svg.append('path')
        .datum(parsedData)
        .attr('fill', 'none')
        .attr('stroke', '#ff2d55')
        .attr('stroke-width', 2)
        .attr('d', lineDetected)

      const pathBlocked = svg.append('path')
        .datum(parsedData)
        .attr('fill', 'none')
        .attr('stroke', '#00ff88')
        .attr('stroke-width', 2)
        .attr('d', lineBlocked)

      // Animate lines
      const animateLine = (path: d3.Selection<SVGPathElement, any, null, undefined>) => {
        const length = path.node()?.getTotalLength() || 0
        path
          .attr('stroke-dasharray', `${length} ${length}`)
          .attr('stroke-dashoffset', length)
          .transition()
          .duration(1500)
          .ease(d3.easeLinear)
          .attr('stroke-dashoffset', 0)
      }

      animateLine(pathDetected)
      animateLine(pathBlocked)

      // Tooltip bisector
      const focus = svg.append('g').style('display', 'none')
      
      focus.append('line')
        .attr('class', 'stroke-cyber-border-hi')
        .attr('y1', 0)
        .attr('y2', innerHeight)
        .attr('stroke-dasharray', '3 3')

      svg.append('rect')
        .attr('width', innerWidth)
        .attr('height', innerHeight)
        .style('fill', 'none')
        .style('pointer-events', 'all')
        .on('mouseover', () => {
          focus.style('display', null)
          if (tooltipRef.current) d3.select(tooltipRef.current).style('display', 'block')
        })
        .on('mouseout', () => {
          focus.style('display', 'none')
          if (tooltipRef.current) d3.select(tooltipRef.current).style('display', 'none')
        })
        .on('mousemove', (event) => {
          const x0 = x.invert(d3.pointer(event)[0])
          const bisectDate = d3.bisector<any, Date>(d => d.dateObj).left
          const i = bisectDate(parsedData, x0, 1)
          const d0 = parsedData[i - 1]
          const d1 = parsedData[i]
          let d = d0
          if (d1) {
            d = x0.getTime() - d0.dateObj.getTime() > d1.dateObj.getTime() - x0.getTime() ? d1 : d0
          }

          focus.select('line')
            .attr('transform', `translate(${x(d.dateObj)},0)`)

          if (tooltipRef.current) {
            d3.select(tooltipRef.current)
              .style('left', `${event.offsetX + 15}px`)
              .style('top', `${event.offsetY - 20}px`)
              .html(`
                <div class="mb-1 text-cyber-muted">${d.dateObj.toLocaleDateString()}</div>
                <div class="flex items-center gap-2 text-cyber-red"><div class="w-2 h-2 rounded-full bg-cyber-red"></div>Detected: ${d.detected}</div>
                <div class="flex items-center gap-2 text-cyber-green"><div class="w-2 h-2 rounded-full bg-cyber-green"></div>Blocked: ${d.blocked}</div>
              `)
          }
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
