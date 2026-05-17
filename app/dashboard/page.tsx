'use client'

import { motion } from 'framer-motion'
import { ShieldAlert, Mail, Key, Building2 } from 'lucide-react'
import GlassCard from '../../components/ui/GlassCard'
import AnimatedCounter from '../../components/ui/AnimatedCounter'
import DonutChart from '../../components/charts/DonutChart'
import LineChart from '../../components/charts/LineChart'
import BarChart from '../../components/charts/BarChart'
import HeatmapChart from '../../components/charts/HeatmapChart'
import { dashboardStats, threatFeedItems } from '../../lib/mockData'

const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.08, delayChildren: 0.1 } }
}

const item = {
  hidden: { opacity: 0, y: 20, scale: 0.97 },
  show: { opacity: 1, y: 0, scale: 1, transition: { duration: 0.3 } }
}

export default function Dashboard() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.25, ease: 'easeOut' }}
      className="w-full px-6 py-6"
    >
      {/* Stat Cards */}
      <motion.div variants={container} initial="hidden" animate="show" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
        
        <motion.div variants={item}>
          <GlassCard glow="none" className="p-5 flex flex-col relative overflow-hidden">
            <div className="absolute top-0 right-0 p-4 opacity-10">
              <ShieldAlert size={64} className="text-cyber-red" />
            </div>
            <div className="flex items-center space-x-3 text-cyber-muted mb-2">
              <ShieldAlert size={18} className="text-cyber-red" />
              <span className="font-mono text-xs uppercase tracking-widest">Total Threats Today</span>
            </div>
            <div className="flex items-end space-x-3">
              <AnimatedCounter target={dashboardStats.totalThreats} className="text-3xl text-cyber-text" />
              <span className="font-mono text-xs text-cyber-red mb-1.5">+12.4% ↑</span>
            </div>
          </GlassCard>
        </motion.div>

        <motion.div variants={item}>
          <GlassCard glow="none" className="p-5 flex flex-col relative overflow-hidden">
            <div className="absolute top-0 right-0 p-4 opacity-10">
              <Mail size={64} className="text-cyber-amber" />
            </div>
            <div className="flex items-center space-x-3 text-cyber-muted mb-2">
              <Mail size={18} className="text-cyber-amber" />
              <span className="font-mono text-xs uppercase tracking-widest">High-Risk Emails</span>
            </div>
            <div className="flex items-end space-x-3">
              <AnimatedCounter target={dashboardStats.highRiskEmails} className="text-3xl text-cyber-text" />
              <span className="font-mono text-xs text-cyber-red mb-1.5">+8.2% ↑</span>
            </div>
          </GlassCard>
        </motion.div>

        <motion.div variants={item}>
          <GlassCard glow="none" className="p-5 flex flex-col relative overflow-hidden">
            <div className="absolute top-0 right-0 p-4 opacity-10">
              <Key size={64} className="text-cyber-blue" />
            </div>
            <div className="flex items-center space-x-3 text-cyber-muted mb-2">
              <Key size={18} className="text-cyber-blue" />
              <span className="font-mono text-xs uppercase tracking-widest">Credential Alerts</span>
            </div>
            <div className="flex items-end space-x-3">
              <AnimatedCounter target={dashboardStats.credentialAlerts} className="text-3xl text-cyber-text" />
              <span className="font-mono text-xs text-cyber-green mb-1.5">-3.1% ↓</span>
            </div>
          </GlassCard>
        </motion.div>

        <motion.div variants={item}>
          <GlassCard glow="none" className="p-5 flex flex-col relative overflow-hidden">
            <div className="absolute top-0 right-0 p-4 opacity-10">
              <Building2 size={64} className="text-cyber-purple" />
            </div>
            <div className="flex items-center space-x-3 text-cyber-muted mb-2">
              <Building2 size={18} className="text-cyber-purple" />
              <span className="font-mono text-xs uppercase tracking-widest">Brands Impersonated</span>
            </div>
            <div className="flex items-end space-x-3">
              <AnimatedCounter target={dashboardStats.brandsImpersonated} className="text-3xl text-cyber-text" />
              <span className="font-mono text-xs text-cyber-purple mb-1.5">+2 new</span>
            </div>
          </GlassCard>
        </motion.div>

      </motion.div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 xl:grid-cols-10 gap-6 mb-6">
        
        <div className="col-span-1 xl:col-span-4">
          <GlassCard glow="none" className="p-5 h-full min-h-[300px]">
            <h2 className="font-mono text-xs uppercase tracking-widest text-cyber-muted mb-4">Threat Distribution</h2>
            <DonutChart data={dashboardStats.donutData} />
          </GlassCard>
        </div>

        <div className="col-span-1 xl:col-span-3">
          <GlassCard glow="none" className="p-5 h-full min-h-[300px]">
            <h2 className="font-mono text-xs uppercase tracking-widest text-cyber-muted mb-4">30-Day Activity</h2>
            <div className="flex justify-between items-center mb-2">
              <div className="flex items-center space-x-4 font-mono text-[10px]">
                <div className="flex items-center space-x-1.5"><div className="w-2 h-2 rounded-full bg-cyber-red"></div><span className="text-cyber-text">Detected</span></div>
                <div className="flex items-center space-x-1.5"><div className="w-2 h-2 rounded-full bg-cyber-green"></div><span className="text-cyber-text">Blocked</span></div>
              </div>
            </div>
            <LineChart data={dashboardStats.trendData} />
          </GlassCard>
        </div>

        <div className="col-span-1 xl:col-span-3">
          <GlassCard glow="none" className="p-5 h-full min-h-[300px]">
            <h2 className="font-mono text-xs uppercase tracking-widest text-cyber-muted mb-4">Top Targets</h2>
            <BarChart data={dashboardStats.brandData} />
          </GlassCard>
        </div>
      </div>

      {/* Bottom Row */}
      <div className="grid grid-cols-1 xl:grid-cols-10 gap-6">
        
        <div className="col-span-1 xl:col-span-6">
          <GlassCard glow="none" className="p-5 h-full min-h-[300px]">
            <h2 className="font-mono text-xs uppercase tracking-widest text-cyber-muted mb-4">12-Week Heatmap</h2>
            <HeatmapChart data={dashboardStats.heatmapData} />
          </GlassCard>
        </div>

        <div className="col-span-1 xl:col-span-4">
          <GlassCard glow="none" className="p-0 h-full overflow-hidden flex flex-col min-h-[400px]">
            <div className="px-5 py-4 border-b border-cyber-border/50">
              <h2 className="font-mono text-xs uppercase tracking-widest text-cyber-muted">Live Feed</h2>
            </div>
            <div className="flex-1 overflow-y-auto max-h-[400px] p-2 custom-scrollbar">
              {threatFeedItems.slice(0, 15).map((item, i) => (
                <div key={`${item.id}-${i}`} className="px-4 py-3 border-b border-cyber-border/30 hover:bg-cyber-surface transition-colors flex items-start gap-3">
                  <div className="mt-1">
                    <span className={`font-mono text-[9px] px-1.5 py-0.5 rounded border ${
                      item.severity === 'CRITICAL' ? 'border-cyber-red text-cyber-red bg-cyber-red/10' :
                      item.severity === 'HIGH' ? 'border-cyber-amber text-cyber-amber bg-cyber-amber/10' :
                      item.severity === 'MEDIUM' ? 'border-cyber-blue text-cyber-blue bg-cyber-blue/10' :
                      'border-cyber-muted text-cyber-muted bg-cyber-surface'
                    }`}>
                      {item.type.toUpperCase()}
                    </span>
                  </div>
                  <div className="flex-1">
                    <div className="text-sm font-sans text-cyber-text">{item.description}</div>
                    <div className="flex justify-between items-center mt-1">
                      <span className="font-mono text-[10px] text-cyber-muted">{item.timestamp}</span>
                      <div className={`w-1.5 h-1.5 rounded-full ${
                        item.severity === 'CRITICAL' ? 'bg-cyber-red' :
                        item.severity === 'HIGH' ? 'bg-cyber-amber' :
                        item.severity === 'MEDIUM' ? 'bg-cyber-blue' :
                        'bg-cyber-muted'
                      }`} />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </GlassCard>
        </div>

      </div>
    </motion.div>
  )
}
