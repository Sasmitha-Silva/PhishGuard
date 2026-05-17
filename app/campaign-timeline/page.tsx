'use client'

import { useRef, useEffect, useState } from 'react'
import * as d3 from 'd3'
import { motion, AnimatePresence } from 'framer-motion'
import { CalendarClock, Play, Pause, RotateCcw, X } from 'lucide-react'
import GlassCard from '../../components/ui/GlassCard'
import ThreatBadge from '../../components/ui/ThreatBadge'
import { campaigns, Campaign } from '../../lib/mockData'

export default function CampaignTimeline() {
  const [selectedCampaign, setSelectedCampaign] = useState<Campaign | null>(null)
  const [isPlaying, setIsPlaying] = useState(false)
  const [nowTime, setNowTime] = useState<number>(Date.now() - 365 * 86400000) // Start a year ago
  const svgRef = useRef<SVGSVGElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  const zoomRef = useRef<any>(null)

  // Timeline rendering
  useEffect(() => {
    if (!svgRef.current) return

    d3.select(svgRef.current).selectAll('*').remove()

    const observer = new ResizeObserver(entries => {
      if (entries.length) {
        const { width, height } = entries[0].contentRect
        renderChart(width, height)
      }
    })
    
    if (containerRef.current) observer.observe(containerRef.current)

    function renderChart(width: number, height: number) {
      const margin = { top: 20, right: 30, bottom: 30, left: 150 }
      const innerWidth = width - margin.left - margin.right
      const innerHeight = height - margin.top - margin.bottom

      const svgSelection = d3.select(svgRef.current)
      svgSelection.selectAll('*').remove()

      const svg = svgSelection
        .attr('width', width)
        .attr('height', height)
      
      const g = svg.append('g')
        .attr('transform', `translate(${margin.left},${margin.top})`)

      const minDate = d3.min(campaigns, d => new Date(d.startDate)) as Date
      const maxDate = new Date()

      const x = d3.scaleTime()
        .domain([minDate, maxDate])
        .range([0, innerWidth])

      const tracks = Array.from(new Set(campaigns.map(d => d.track)))

      const y = d3.scaleBand()
        .domain(tracks)
        .range([0, innerHeight])
        .padding(0.2)

      // Axes
      const xAxis = g.append('g')
        .attr('transform', `translate(0,${innerHeight})`)
        .call(d3.axisBottom(x).ticks(8))
        .attr('class', 'font-mono text-xs text-cyber-muted')
      
      xAxis.select('.domain').attr('stroke', 'rgba(0, 212, 255, 0.2)')

      const yAxis = g.append('g')
        .call(d3.axisLeft(y).tickSize(0))
        .attr('class', 'font-mono text-[10px] text-cyber-text')
      
      yAxis.select('.domain').remove()

      // Grid lines
      g.append('g')
        .attr('class', 'text-[rgba(0,212,255,0.05)]')
        .call(d3.axisBottom(x).ticks(8).tickSize(-innerHeight).tickFormat(() => ''))
        .select('.domain').remove()

      const clip = svg.append('defs').append('SVGClipPath')
        .attr('id', 'clip')
        .append('rect')
        .attr('width', innerWidth)
        .attr('height', innerHeight)

      const rectsGroup = g.append('g').attr('clip-path', 'url(#clip)')

      // Draw campaigns
      const rects = rectsGroup.selectAll('rect.campaign')
        .data(campaigns)
        .enter()
        .append('rect')
        .attr('class', 'campaign cursor-pointer')
        .attr('x', d => x(new Date(d.startDate)))
        .attr('y', d => (y(d.track) as number) + y.bandwidth() / 4)
        .attr('width', d => Math.max(x(new Date(d.endDate)) - x(new Date(d.startDate)), 2))
        .attr('height', y.bandwidth() / 2)
        .attr('rx', 4)
        .attr('fill', d => {
          if (d.severity === 'CRITICAL') return '#ff2d55'
          if (d.severity === 'HIGH') return '#ffaa00'
          return '#00d4ff'
        })
        .attr('opacity', 0.7)
        .on('mouseover', function(event, d) {
          d3.select(this).attr('opacity', 1).attr('stroke', '#fff').attr('stroke-width', 2)
        })
        .on('mouseout', function(event, d) {
          d3.select(this).attr('opacity', 0.7).attr('stroke', 'none')
        })
        .on('click', (event, d) => {
          setSelectedCampaign(d)
        })

      // Zoom
      const zoom = d3.zoom<SVGSVGElement, unknown>()
        .scaleExtent([1, 10])
        .translateExtent([[0, 0], [innerWidth, innerHeight]])
        .extent([[0, 0], [innerWidth, innerHeight]])
        .on('zoom', (event) => {
          const newX = event.transform.rescaleX(x)
          xAxis.call(d3.axisBottom(newX).ticks(8));
          
          rects
            .attr('x', d => newX(new Date(d.startDate)))
            .attr('width', d => Math.max(newX(new Date(d.endDate)) - newX(new Date(d.startDate)), 2));
            
          (g.selectAll('.text-[rgba(0,212,255,0.05)]') as any)
            .call(d3.axisBottom(newX).ticks(8).tickSize(-innerHeight).tickFormat(() => ''))
        })

      svg.call(zoom)
      zoomRef.current = zoom
    }

    return () => observer.disconnect()
  }, [])

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.25 }}
      className="w-full px-6 py-6 h-[calc(100vh-3.5rem)] flex flex-col"
    >
      {/* Filter Bar */}
      <GlassCard glow="none" className="p-3 mb-4 shrink-0 flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-4 md:gap-6 font-mono text-xs w-full md:w-auto">
          <div className="flex items-center gap-2">
            <span className="text-cyber-muted">Type:</span>
            <label className="flex items-center gap-1 text-cyber-text"><input type="checkbox" defaultChecked className="accent-cyber-blue" /> Credential</label>
            <label className="flex items-center gap-1 text-cyber-text"><input type="checkbox" defaultChecked className="accent-cyber-blue" /> BEC</label>
            <label className="flex items-center gap-1 text-cyber-text"><input type="checkbox" defaultChecked className="accent-cyber-blue" /> Malware</label>
          </div>
          
          <div className="flex items-center gap-2">
            <span className="text-cyber-muted">Region:</span>
            <select className="bg-cyber-bg border border-cyber-border rounded px-2 py-1 text-cyber-text">
              <option>Global</option>
            </select>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-cyber-muted">Severity:</span>
            <select className="bg-cyber-bg border border-cyber-border rounded px-2 py-1 text-cyber-text">
              <option>All</option>
            </select>
          </div>
        </div>

        <div className="flex items-center gap-2 w-full md:w-auto justify-end">
          <button onClick={() => setIsPlaying(!isPlaying)} className="flex items-center gap-2 px-3 py-1.5 bg-cyber-blue/10 text-cyber-blue border border-cyber-blue/50 rounded hover:bg-cyber-blue/20 transition-colors font-mono text-xs">
            {isPlaying ? <Pause size={14} /> : <Play size={14} />}
            {isPlaying ? 'PAUSE' : 'PLAY TIMELINE'}
          </button>
          <button className="p-1.5 text-cyber-muted hover:text-cyber-text transition-colors">
            <RotateCcw size={16} />
          </button>
        </div>
      </GlassCard>

      {/* Main Timeline */}
      <GlassCard glow="none" className="flex-1 overflow-hidden relative mb-4 p-0 min-h-[300px]">
        <div className="absolute top-4 right-4 z-10 flex flex-col md:flex-row gap-2 md:gap-4 font-mono text-[10px]">
          <div className="flex items-center gap-1"><div className="w-2 h-2 rounded bg-[#ff2d55]" /> CRITICAL</div>
          <div className="flex items-center gap-1"><div className="w-2 h-2 rounded bg-[#ffaa00]" /> HIGH</div>
          <div className="flex items-center gap-1"><div className="w-2 h-2 rounded bg-[#00d4ff]" /> MEDIUM</div>
        </div>
        <div ref={containerRef} className="w-full h-full">
          <svg ref={svgRef} className="w-full h-full" />
        </div>
      </GlassCard>

      {/* Detail Panel */}
      <AnimatePresence>
        {selectedCampaign && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="shrink-0"
          >
            <GlassCard glow={selectedCampaign.severity === 'CRITICAL' ? 'red' : 'none'} className="p-4 sm:p-6 relative">
              <button 
                onClick={() => setSelectedCampaign(null)}
                className="absolute top-4 right-4 text-cyber-muted hover:text-cyber-text"
              >
                <X size={20} />
              </button>
              
              <div className="flex flex-col sm:flex-row items-start justify-between mb-4 pr-8 gap-4">
                <div>
                  <h3 className="text-lg sm:text-xl font-mono font-bold text-cyber-text mb-2">Campaign: {selectedCampaign.name}</h3>
                  <div className="font-mono text-[10px] sm:text-xs text-cyber-muted flex flex-wrap items-center gap-4">
                    <span>{new Date(selectedCampaign.startDate).toLocaleDateString()} — {new Date(selectedCampaign.endDate).toLocaleDateString()}</span>
                    <span>Track: {selectedCampaign.track}</span>
                  </div>
                </div>
                <ThreatBadge severity={selectedCampaign.severity} />
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6 mb-4 font-mono text-xs sm:text-sm">
                <div>
                  <div className="text-[10px] text-cyber-muted tracking-widest uppercase mb-1">Volume</div>
                  <div className="text-cyber-text">{selectedCampaign.volume.toLocaleString()} emails sent</div>
                </div>
                <div>
                  <div className="text-[10px] text-cyber-muted tracking-widest uppercase mb-1">Peak Volume</div>
                  <div className="text-cyber-text">{selectedCampaign.peakVolume.toLocaleString()}/day</div>
                </div>
                <div>
                  <div className="text-[10px] text-cyber-muted tracking-widest uppercase mb-1">Phishing Kit</div>
                  <div className="text-cyber-amber">{selectedCampaign.phishingKit}</div>
                </div>
                <div>
                  <div className="text-[10px] text-cyber-muted tracking-widest uppercase mb-1">Attack Vector</div>
                  <div className="text-cyber-text uppercase">{selectedCampaign.attackVector}</div>
                </div>
              </div>

              <div className="font-sans text-sm text-cyber-muted leading-relaxed">
                {selectedCampaign.description} targets primarily located in {selectedCampaign.targetRegions.join(', ')}. 
                Impersonates {selectedCampaign.impersonatedBrand} with an estimated {selectedCampaign.estimatedVictims} victims.
              </div>
            </GlassCard>
          </motion.div>
        )}
      </AnimatePresence>

    </motion.div>
  )
}
