'use client'

import { useRef, useEffect } from 'react'
import * as d3 from 'd3'
import { motion } from 'framer-motion'
import { SankeyNode, SankeyLink, sankey as d3Sankey, sankeyLinkHorizontal } from 'd3-sankey'
import GlassCard from '../../components/ui/GlassCard'
import { correlationData } from '../../lib/mockData'

export default function ThreatCorrelation() {
  const svgRef = useRef<SVGSVGElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  const tooltipRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!svgRef.current || !correlationData) return

    d3.select(svgRef.current).selectAll('*').remove()

    const observer = new ResizeObserver(entries => {
      if (entries.length) {
        const { width, height } = entries[0].contentRect
        renderChart(width, height)
      }
    })
    
    if (containerRef.current) observer.observe(containerRef.current)

    function renderChart(width: number, height: number) {
      const margin = { top: 20, right: 20, bottom: 20, left: 20 }
      const innerWidth = width - margin.left - margin.right
      const innerHeight = height - margin.top - margin.bottom

      const svgSelection = d3.select(svgRef.current)
      svgSelection.selectAll('*').remove()

      const svg = svgSelection
        .attr('width', width)
        .attr('height', height)
        .append('g')
        .attr('transform', `translate(${margin.left},${margin.top})`)

      const colorScale = d3.scaleOrdinal<string>()
        .domain(['actor', 'kit', 'infrastructure', 'victim', 'data'])
        .range(['#ff2d55', '#ffaa00', '#b44dff', '#00d4ff', '#7f1a2a'])

      // Prepare data
      // D3 sankey mutates objects, so we need to clone them
      const sankeyData = {
        nodes: correlationData.nodes.map(d => ({ ...d })),
        links: correlationData.links.map(d => ({ ...d }))
      }

      const sankeyGenerator = d3Sankey<any, any>()
        .nodeId(d => d.id)
        .nodeWidth(15)
        .nodePadding(20)
        .extent([[0, 0], [innerWidth, innerHeight]])

      const { nodes, links } = sankeyGenerator(sankeyData)

      // Links
      const link = svg.append('g')
        .attr('fill', 'none')
        .attr('stroke-opacity', 0.2)
        .selectAll('g')
        .data(links)
        .join('g')
        .style('mix-blend-mode', 'screen')

      link.append('path')
        .attr('d', sankeyLinkHorizontal())
        .attr('stroke', d => colorScale((d.source as any).type))
        .attr('stroke-width', d => Math.max(1, d.width!))
        .attr('class', 'sankey-link transition-opacity duration-300')

      // Nodes
      const node = svg.append('g')
        .selectAll('g')
        .data(nodes)
        .join('g')
        .attr('transform', d => `translate(${d.x0},${d.y0})`)
        .on('mouseover', function(event, d) {
          d3.selectAll('.sankey-link')
            .attr('stroke-opacity', l => ((l as any).source.id === d.id || (l as any).target.id === d.id) ? 0.8 : 0.05)
          
          if (tooltipRef.current) {
            d3.select(tooltipRef.current)
              .style('display', 'block')
              .style('left', `${event.offsetX + 15}px`)
              .style('top', `${event.offsetY - 20}px`)
              .html(`
                <div class="font-sans text-sm font-bold">${d.name}</div>
                <div class="font-mono text-xs text-cyber-muted mt-1 capitalize">${d.type}</div>
                <div class="font-mono text-xs mt-1">Flow: ${d.value}</div>
              `)
          }
        })
        .on('mouseout', function() {
          d3.selectAll('.sankey-link').attr('stroke-opacity', 0.2)
          if (tooltipRef.current) d3.select(tooltipRef.current).style('display', 'none')
        })

      node.append('rect')
        .attr('height', d => d.y1! - d.y0!)
        .attr('width', d => d.x1! - d.x0!)
        .attr('fill', d => colorScale(d.type))
        .attr('rx', 2)

      node.append('text')
        .attr('x', d => d.x0! < width / 2 ? 6 + (d.x1! - d.x0!) : -6)
        .attr('y', d => (d.y1! - d.y0!) / 2)
        .attr('dy', '0.35em')
        .attr('text-anchor', d => d.x0! < width / 2 ? 'start' : 'end')
        .text(d => d.name)
        .attr('class', 'font-mono text-xs fill-cyber-text font-bold shadow-sm')
        .style('pointer-events', 'none')

      // Column labels
      const columns = [
        { label: 'Actors', x: 0 },
        { label: 'Kits', x: innerWidth * 0.25 },
        { label: 'Infrastructure', x: innerWidth * 0.5 },
        { label: 'Victims', x: innerWidth * 0.75 },
        { label: 'Data', x: innerWidth }
      ]
      
      const labels = svg.append('g').attr('transform', `translate(0, -10)`)
      columns.forEach(col => {
        labels.append('text')
          .attr('x', col.x)
          .attr('y', 0)
          .attr('text-anchor', col.x === 0 ? 'start' : col.x === innerWidth ? 'end' : 'middle')
          .text(col.label)
          .attr('class', 'font-mono text-[10px] tracking-widest uppercase fill-cyber-muted')
      })

    }

    return () => observer.disconnect()
  }, [])

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.25 }}
      className="w-full px-6 py-6 h-[calc(100vh-3.5rem)] flex flex-col gap-6"
    >
      
      {/* Top Panel - Sankey */}
      <GlassCard glow="none" className="flex-1 relative p-4 flex flex-col overflow-hidden min-h-[300px]">
        <h2 className="font-mono text-xs uppercase tracking-widest text-cyber-muted mb-4 shrink-0">Threat Value Chain</h2>
        <div ref={containerRef} className="flex-1 w-full relative pt-4">
          <svg ref={svgRef} className="w-full h-full overflow-visible" />
          <div ref={tooltipRef} className="d3-tooltip" style={{ display: 'none' }} />
        </div>
      </GlassCard>

      {/* Bottom Panel - Force Graph Placeholder */}
      <GlassCard glow="none" className="flex-1 relative p-4 flex flex-col min-h-[300px]">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-4 shrink-0">
          <h2 className="font-mono text-xs uppercase tracking-widest text-cyber-muted">Entity Graph</h2>
          <div className="flex flex-wrap gap-2 font-mono text-[10px]">
            {['All', 'Domains', 'IPs', 'Kits', 'Actors', 'Campaigns'].map(filter => (
              <button key={filter} className="px-2 py-1 bg-cyber-surface border border-cyber-border rounded hover:text-cyber-blue hover:border-cyber-blue transition-colors">
                {filter}
              </button>
            ))}
          </div>
        </div>
        
        <div className="flex-1 flex items-center justify-center border border-cyber-border/30 rounded bg-cyber-bg/50 relative overflow-hidden">
           {/* Mock Network Visual */}
           <div className="absolute inset-0 opacity-20" style={{ background: 'radial-gradient(circle at center, rgba(0,212,255,0.2) 0%, transparent 70%)'}}></div>
           <div className="text-cyber-muted font-mono text-sm flex flex-col items-center">
             <div className="w-16 h-16 rounded-full border-2 border-cyber-blue animate-pulse-slow mb-4 flex items-center justify-center">
               <div className="w-8 h-8 bg-cyber-blue rounded-full"></div>
             </div>
             Loading Entity Data...
           </div>
        </div>
      </GlassCard>

    </motion.div>
  )
}
