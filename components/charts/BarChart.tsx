'use client'

import { useRef, useEffect } from 'react'
import * as d3 from 'd3'

interface BarData {
  brand: string
  count: number
  color: string
}

export default function BarChart({ data }: { data: BarData[] }) {
  const svgRef = useRef<SVGSVGElement>(null)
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
      const margin = { top: 10, right: 40, bottom: 10, left: 80 }
      const innerWidth = width - margin.left - margin.right
      const innerHeight = height - margin.top - margin.bottom

      const svgSelection = d3.select(svgRef.current)
      svgSelection.selectAll('*').remove()

      const svg = svgSelection
        .attr('width', width)
        .attr('height', height)
        .append('g')
        .attr('transform', `translate(${margin.left},${margin.top})`)

      const y = d3.scaleBand()
        .range([0, innerHeight])
        .domain(data.map(d => d.brand))
        .padding(0.3)

      const x = d3.scaleLinear()
        .domain([0, d3.max(data, d => d.count) as number])
        .range([0, innerWidth])

      // Y axis labels
      svg.append('g')
        .call(d3.axisLeft(y).tickSize(0).tickPadding(10))
        .attr('class', 'text-cyber-text font-sans text-xs')
        .select('.domain').remove()

      // Bars
      svg.selectAll('.bar')
        .data(data)
        .enter()
        .append('rect')
        .attr('class', 'bar')
        .attr('y', d => y(d.brand) as number)
        .attr('height', y.bandwidth())
        .attr('fill', d => d.color)
        .attr('rx', 2)
        .attr('x', 0)
        .attr('width', 0)
        .transition()
        .duration(600)
        .delay((d, i) => i * 60)
        .ease(d3.easeQuadOut)
        .attr('width', d => x(d.count))

      // Value labels
      svg.selectAll('.label')
        .data(data)
        .enter()
        .append('text')
        .attr('class', 'label font-mono text-xs fill-cyber-muted')
        .attr('y', d => (y(d.brand) as number) + y.bandwidth() / 2 + 4)
        .attr('x', d => x(d.count) + 10)
        .text(d => d.count)
        .style('opacity', 0)
        .transition()
        .duration(600)
        .delay((d, i) => i * 60 + 300)
        .style('opacity', 1)
    }

    return () => observer.disconnect()
  }, [data])

  return (
    <div ref={containerRef} style={{ width: '100%', height: '300px' }}>
      <svg ref={svgRef} style={{ width: '100%', height: '100%', overflow: 'visible' }} />
    </div>
  )
}
