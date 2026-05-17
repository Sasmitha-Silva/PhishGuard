'use client'

import { useRef, useEffect } from 'react'
import * as d3 from 'd3'
import { RedirectChain } from '../../lib/mockData'

export default function ForceGraph({ data, onNodeClick }: { data: RedirectChain, onNodeClick?: (nodeId: string) => void }) {
  const svgRef = useRef<SVGSVGElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!svgRef.current || !data) return

    d3.select(svgRef.current).selectAll('*').remove()

    let cleanupData: { simulation: d3.Simulation<any, any>, clearAnimation: () => void } | null = null

    const observer = new ResizeObserver(entries => {
      if (entries.length) {
        const { width, height } = entries[0].contentRect
        if (cleanupData) {
          cleanupData.simulation.stop()
          cleanupData.clearAnimation()
        }
        cleanupData = renderChart(width, height)
      }
    })
    
    if (containerRef.current) observer.observe(containerRef.current)

    function renderChart(width: number, height: number) {
      const svg = d3.select(svgRef.current)
      
      // Clear existing content before re-rendering
      svg.selectAll('*').remove()

      svg.attr('width', width).attr('height', height)
      
      const g = svg.append('g')

      const zoom = d3.zoom<SVGSVGElement, unknown>()
        .scaleExtent([0.1, 4])
        .on('zoom', (event) => {
          g.attr('transform', event.transform)
        })

      svg.call(zoom)

      // Arrow markers
      svg.append('defs').append('marker')
        .attr('id', 'arrow')
        .attr('viewBox', '0 -5 10 10')
        .attr('refX', 20) // adjust depending on node radius
        .attr('refY', 0)
        .attr('markerWidth', 6)
        .attr('markerHeight', 6)
        .attr('orient', 'auto')
        .append('path')
        .attr('d', 'M0,-5L10,0L0,5')
        .attr('fill', 'rgba(0, 212, 255, 0.4)')

      svg.append('defs').append('marker')
        .attr('id', 'arrow-malicious')
        .attr('viewBox', '0 -5 10 10')
        .attr('refX', 20)
        .attr('refY', 0)
        .attr('markerWidth', 6)
        .attr('markerHeight', 6)
        .attr('orient', 'auto')
        .append('path')
        .attr('d', 'M0,-5L10,0L0,5')
        .attr('fill', 'rgba(255, 45, 85, 0.6)')

      // Map links to objects with references to node objects
      const links = data.edges.map(d => Object.create(d))
      const nodes = data.nodes.map(d => Object.create(d))

      const simulation = d3.forceSimulation(nodes)
        .force('link', d3.forceLink(links).id((d: any) => d.id).distance(150))
        .force('charge', d3.forceManyBody().strength(-300))
        .force('center', d3.forceCenter(width / 2, height / 2))
        .force('collision', d3.forceCollide().radius(30))

      const link = g.append('g')
        .attr('stroke-opacity', 0.6)
        .selectAll('line')
        .data(links)
        .join('line')
        .attr('stroke-width', 2)
        .attr('stroke', (d: any) => d.target.malicious ? 'rgba(255, 45, 85, 0.6)' : 'rgba(0, 212, 255, 0.4)')
        .attr('marker-end', (d: any) => d.target.malicious ? 'url(#arrow-malicious)' : 'url(#arrow)')

      const node = g.append('g')
        .selectAll('g')
        .data(nodes)
        .join('g')
        .call(d3.drag<any, any>()
          .on('start', dragstarted)
          .on('drag', dragged)
          .on('end', dragended))
        .on('click', (event, d) => {
          if (onNodeClick) onNodeClick(d.id)
        })

      node.append('circle')
        .attr('r', (d: any) => d.type === 'origin' ? 16 : d.type === 'destination' ? 18 : d.type === 'redirect' ? 12 : 10)
        .attr('fill', (d: any) => {
          if (d.type === 'origin') return '#00d4ff'
          if (d.type === 'redirect') return '#ffaa00'
          if (d.type === 'tracker') return '#b44dff'
          return d.malicious ? '#ff2d55' : '#00ff88'
        })
        .attr('class', (d: any) => d.malicious ? 'animate-glow-red' : '')
        .attr('stroke', '#0a0f1e')
        .attr('stroke-width', 2)

      node.append('text')
        .text((d: any) => d.domain)
        .attr('x', 22)
        .attr('y', 4)
        .attr('class', 'font-mono text-xs fill-cyber-text shadow-sm')

      simulation.on('tick', () => {
        link
          .attr('x1', (d: any) => d.source.x)
          .attr('y1', (d: any) => d.source.y)
          .attr('x2', (d: any) => d.target.x)
          .attr('y2', (d: any) => d.target.y)

        node.attr('transform', (d: any) => `translate(${d.x},${d.y})`)
      })

      let animationTimeout: NodeJS.Timeout
      // Animate dots along paths
      function animatePath() {
        links.forEach((d: any) => {
          g.append('circle')
            .attr('r', 3)
            .attr('fill', '#fff')
            .attr('cx', d.source.x)
            .attr('cy', d.source.y)
            .transition()
            .duration(2000)
            .ease(d3.easeLinear)
            .attr('cx', d.target.x)
            .attr('cy', d.target.y)
            .remove()
        })
        animationTimeout = setTimeout(animatePath, 3000)
      }
      animationTimeout = setTimeout(animatePath, 1000)

      function dragstarted(event: any) {
        if (!event.active) simulation.alphaTarget(0.3).restart()
        event.subject.fx = event.subject.x
        event.subject.fy = event.subject.y
      }

      function dragged(event: any) {
        event.subject.fx = event.x
        event.subject.fy = event.y
      }

      function dragended(event: any) {
        if (!event.active) simulation.alphaTarget(0)
        event.subject.fx = null
        event.subject.fy = null
      }

      return { simulation, clearAnimation: () => clearTimeout(animationTimeout) }
    }



    return () => {
      observer.disconnect()
      if (cleanupData) {
        cleanupData.simulation.stop()
        cleanupData.clearAnimation()
      }
    }
  }, [data])

  return (
    <div ref={containerRef} className="w-full h-full min-h-[400px]">
      <svg ref={svgRef} className="w-full h-full cursor-move" />
    </div>
  )
}
