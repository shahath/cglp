import React, { useMemo } from 'react';
import type { Employee, Investor, Investment, Commission } from '../types';
import CompanyLogo from './CompanyLogo';
import { 
  TreeDeciduous, 
  Users, 
  UserCheck, 
  TrendingUp, 
  DollarSign, 
  Briefcase,
  Layers,
  Award,
  ArrowUpRight,
  Calculator
} from 'lucide-react';

interface DashboardProps {
  employees: Employee[];
  investors: Investor[];
  investments: Investment[];
  commissions: Commission[];
  onNavigate: (tab: string) => void;
}

export default function Dashboard({
  employees,
  investors,
  investments,
  commissions,
  onNavigate,
}: DashboardProps) {

  // Statistics calculation
  const stats = useMemo(() => {
    const activeInvestments = investments.filter(i => i.status === 'Active');
    const totalInvestmentAmount = activeInvestments.reduce((sum, i) => sum + i.investmentAmount, 0);
    const totalInvestorsCount = investors.length;
    const activeStaffCount = employees.filter(e => e.status === 'Active').length;
    const totalCommissionsPaid = commissions
      .filter(c => c.status === 'Paid')
      .reduce((sum, c) => sum + c.amount, 0);
    const totalCommissionsPending = commissions
      .filter(c => c.status === 'Pending')
      .reduce((sum, c) => sum + c.amount, 0);

    return {
      totalInvestmentAmount,
      totalInvestorsCount,
      activeStaffCount,
      totalCommissionsPaid,
      totalCommissionsPending,
      totalInvestmentsCount: investments.length,
    };
  }, [employees, investors, investments, commissions]);

  // Format LKR Rupee
  const formatLKR = (amount: number) => {
    return new Intl.NumberFormat('en-LK', {
      style: 'currency',
      currency: 'LKR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount).replace('LKR', 'Rs.');
  };

  // Top Land plots by investment
  const topPlots = useMemo(() => {
    const counts: Record<string, { amount: number; count: number }> = {};
    investments.forEach(inv => {
      // Group by approximate locations / plot keywords (e.g. Anuradhapura, Mathugama, Kurunegala)
      let loc = 'Other Plantation';
      if (inv.plotDetails.toLowerCase().includes('anuradhapura')) loc = 'Anuradhapura Estate';
      else if (inv.plotDetails.toLowerCase().includes('mathugama')) loc = 'Mathugama Estate';
      else if (inv.plotDetails.toLowerCase().includes('kurunegala')) loc = 'Kurunegala Estate';
      else if (inv.plotDetails.toLowerCase().includes('coconut')) loc = 'Coconut Plantation';
      else if (inv.plotDetails.toLowerCase().includes('sandalwood')) loc = 'Sandalwood plots';
      else if (inv.plotDetails.toLowerCase().includes('teak')) loc = 'Teak Timber Lot';

      if (!counts[loc]) counts[loc] = { amount: 0, count: 0 };
      counts[loc].amount += inv.investmentAmount;
      counts[loc].count += 1;
    });

    return Object.entries(counts)
      .map(([name, val]) => ({ name, ...val }))
      .sort((a, b) => b.amount - a.amount);
  }, [investments]);

  // Leaderboard of Top Selling Agents (direct and roll up value)
  const topAgents = useMemo(() => {
    const directSales: Record<string, number> = {};
    investments.forEach(inv => {
      directSales[inv.agentId] = (directSales[inv.agentId] || 0) + inv.investmentAmount;
    });

    return Object.entries(directSales)
      .map(([agentId, amount]) => {
        const emp = employees.find(e => e.employeeId === agentId);
        return {
          employeeId: agentId,
          name: emp ? emp.name : 'Unknown Agent',
          designation: emp ? emp.designation : 'Agent',
          branch: emp ? emp.branch : 'Plantation Office',
          amount,
        };
      })
      .sort((a, b) => b.amount - a.amount)
      .slice(0, 4);
  }, [investments, employees]);

  // Monthly investment trends (last 6 months placeholder based on current year dates)
  const monthlyTrends = useMemo(() => {
    // Group investments by month (YYYY-MM)
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const monthlyData: Record<string, number> = {};
    
    // Seed standard months to guarantee display
    for (let i = 0; i < 6; i++) {
      const d = new Date();
      d.setMonth(d.getMonth() - i);
      const mLabel = months[d.getMonth()] + ' ' + d.getFullYear().toString().substring(2);
      monthlyData[mLabel] = 0;
    }

    investments.forEach(inv => {
      try {
        const dateObj = new Date(inv.date);
        const mLabel = months[dateObj.getMonth()] + ' ' + dateObj.getFullYear().toString().substring(2);
        if (monthlyData[mLabel] !== undefined) {
          monthlyData[mLabel] += inv.investmentAmount;
        } else {
          monthlyData[mLabel] = inv.investmentAmount;
        }
      } catch (e) {
        // ignore
      }
    });

    return Object.entries(monthlyData)
      .map(([month, amount]) => ({ month, amount }))
      .reverse();
  }, [investments]);

  // Scale calculations for custom SVG chart
  const maxMonthlyAmount = Math.max(...monthlyTrends.map(m => m.amount), 100000);

  return (
    <div id="dashboard-tab" className="space-y-6">
      {/* Welcome Banner */}
      <div className="relative rounded-[2rem] overflow-hidden bg-gradient-to-br from-zinc-950 via-emerald-950/20 to-emerald-900/40 p-6 md:p-8 text-white shadow-2xl border border-[#0d3c17]/50">
        <div className="absolute right-0 top-0 bottom-0 opacity-[0.14] pointer-events-none flex items-center pr-8 mr-6 select-none">
          <CompanyLogo variant="emblem" size="xl" className="w-56 h-56 md:w-72 md:h-72" isDarkBackground={true} />
        </div>
        <div className="relative z-10 max-w-2xl">
          <span className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-xs font-semibold px-3 py-1 rounded-full uppercase tracking-wider">
            Ceylon Green Life Plantation (Pvt) Ltd
          </span>
          <h1 className="text-2xl md:text-4xl font-bold font-sans mt-3 tracking-tight text-white">
            Asset & Plantation <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-emerald-200">Intelligence Portal</span>
          </h1>
          <p className="text-zinc-400 text-xs md:text-sm mt-3 leading-relaxed">
            Real-time management of agricultural teak, sandalwood, and organic coconut land plots, sales pipeline reporting, commissions allocation, and hierarchy rolling analytics.
          </p>
          <div className="flex flex-wrap gap-3 mt-6">
            <button 
              id="dash-btn-invest"
              onClick={() => onNavigate('investments')}
              className="px-5 py-2.5 btn-premium-green transition-all text-white font-bold text-xs rounded-xl flex items-center gap-2 cursor-pointer"
            >
              <TrendingUp size={14} />
              New Investment
            </button>
            <button 
              id="dash-btn-quote"
              onClick={() => onNavigate('quotation')}
              className="px-5 py-2.5 bg-gradient-to-r from-teal-600 to-emerald-700 hover:from-teal-500 hover:to-emerald-600 border border-teal-500/20 transition-all text-white font-bold text-xs rounded-xl flex items-center gap-2 cursor-pointer shadow-lg shadow-teal-500/10"
            >
              <Calculator size={14} className="text-teal-300" />
              Yield Proposal Planner
            </button>
            <button 
              id="dash-btn-agents"
              onClick={() => onNavigate('hierarchy')}
              className="px-4 py-2.5 bg-zinc-800/80 hover:bg-zinc-800 border border-[#0d3c17]/40 transition-all text-zinc-200 font-semibold text-xs rounded-xl flex items-center gap-2 cursor-pointer"
            >
              <Layers size={14} />
              View Team Hierarchy
            </button>
          </div>
        </div>
      </div>

      {/* Grid of Key Performance Indicators (Bento Style) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* KPI 1: Active Investments LKR */}
        <div id="kpi-investments" className="bg-zinc-900 p-6 rounded-3xl border border-zinc-800 shadow-xl hover:border-zinc-700/60 transition-all flex items-start justify-between">
          <div className="space-y-2">
            <p className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Active Investments</p>
            <h3 className="text-2xl font-bold tracking-tight text-white">{formatLKR(stats.totalInvestmentAmount)}</h3>
            <p className="text-xs text-emerald-400 flex items-center gap-1.5 font-medium">
              <span className="inline-block px-1.5 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-[10px] font-bold">{stats.totalInvestmentsCount} active plots</span>
              on Ceylon soil
            </p>
          </div>
          <div className="p-3 bg-zinc-800/80 border border-zinc-700/40 rounded-2xl text-emerald-400">
            <TreeDeciduous size={20} />
          </div>
        </div>

        {/* KPI 2: Total Investors */}
        <div id="kpi-investors" className="bg-zinc-900 p-6 rounded-3xl border border-zinc-800 shadow-xl hover:border-zinc-700/60 transition-all flex items-start justify-between">
          <div className="space-y-2">
            <p className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Total Customers</p>
            <h3 className="text-2xl font-bold tracking-tight text-white">{stats.totalInvestorsCount}</h3>
            <p className="text-xs text-zinc-400 flex items-center mt-1">
              Unique plantation investors registered
            </p>
          </div>
          <div className="p-3 bg-zinc-800/80 border border-zinc-700/40 rounded-2xl text-indigo-400">
            <UserCheck size={20} />
          </div>
        </div>

        {/* KPI 3: Sales Force Members */}
        <div id="kpi-agents" className="bg-zinc-900 p-6 rounded-3xl border border-zinc-800 shadow-xl hover:border-zinc-700/60 transition-all flex items-start justify-between">
          <div className="space-y-2">
            <p className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Sales Force</p>
            <h3 className="text-2xl font-bold tracking-tight text-white">{stats.activeStaffCount}</h3>
            <p className="text-xs text-zinc-400 flex items-center gap-1.5 font-mono mt-1">
              <Layers size={12} className="text-emerald-400" />
              8-Tier Active Hierarchy
            </p>
          </div>
          <div className="p-3 bg-zinc-800/80 border border-zinc-700/40 rounded-2xl text-teal-400">
            <Users size={20} />
          </div>
        </div>

        {/* KPI 4: Paid Commissions */}
        <div id="kpi-commissions" className="bg-zinc-900 p-6 rounded-3xl border border-zinc-800 shadow-xl hover:border-zinc-700/60 transition-all flex items-start justify-between">
          <div className="space-y-2">
            <p className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Commissions Paid</p>
            <h3 className="text-2xl font-bold tracking-tight text-white">{formatLKR(stats.totalCommissionsPaid)}</h3>
            {stats.totalCommissionsPending > 0 ? (
              <p className="text-xs text-amber-400 bg-amber-500/10 border border-amber-500/20 px-2 py-0.5 rounded-full inline-block text-[10px] font-bold mt-1">
                Pending approval: {formatLKR(stats.totalCommissionsPending)}
              </p>
            ) : (
              <p className="text-xs text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded-full inline-block text-[10px] font-bold mt-1">All payouts cleared</p>
            )}
          </div>
          <div className="p-3 bg-zinc-800/80 border border-zinc-700/40 rounded-2xl text-amber-400">
            <DollarSign size={20} />
          </div>
        </div>
      </div>

      {/* Charts & Plots Insights Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Trend analysis with SVG chart */}
        <div className="bg-zinc-900 p-6 md:p-8 rounded-[2rem] border border-zinc-800 shadow-2xl lg:col-span-2 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="font-bold text-white font-sans">Investment Volume Trends</h3>
              <p className="text-xs text-zinc-500">Monthly LKR volume booked on agricultural products</p>
            </div>
            <span className="text-[10px] font-bold tracking-wider uppercase px-2.5 py-1 bg-zinc-800 text-zinc-300 border border-zinc-700/60 rounded-xl">6-Month Window</span>
          </div>

          <div className="w-full h-56 flex items-end justify-between px-2 pt-4 relative">
            {/* Background horizontal grid lines */}
            <div className="absolute inset-x-0 top-4 bottom-8 flex flex-col justify-between pointer-events-none">
              <div className="w-full border-t border-zinc-800/60 border-dashed" />
              <div className="w-full border-t border-zinc-800/60 border-dashed" />
              <div className="w-full border-t border-zinc-800/60 border-dashed" />
            </div>

            {monthlyTrends.map((data, index) => {
              // Calculate percent height representing amount relative to maxMonthlyAmount
              const heightPct = maxMonthlyAmount > 0 ? (data.amount / maxMonthlyAmount) * 100 : 0;
              return (
                <div key={index} className="flex flex-col items-center flex-1 group z-10">
                  {/* Tooltip on hover */}
                  <div className="opacity-0 group-hover:opacity-100 absolute -top-2 bg-zinc-950 border border-zinc-800 text-white text-[10px] py-1.5 px-3 rounded-xl pointer-events-none transition-all font-mono font-medium shadow-md">
                    {formatLKR(data.amount)}
                  </div>
                  {/* Bar */}
                  <div 
                    style={{ height: `${Math.max(heightPct, 4)}%` }} 
                    className="w-10 sm:w-14 bg-gradient-to-t from-[#014713] to-[#0da12c] hover:from-[#0da12c] hover:to-[#10b981] transition-all rounded-xl cursor-pointer shadow-lg shadow-[#014713]/10 relative"
                  />
                  {/* Label */}
                  <span className="text-[10px] font-medium text-zinc-500 mt-3 font-mono">
                    {data.month}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Lands Plot Yield distribution list */}
        <div className="bg-zinc-900 p-6 md:p-8 rounded-[2rem] border border-zinc-800 shadow-2xl flex flex-col justify-between">
          <div>
            <h3 className="font-bold text-white mb-1 font-sans">Plantation Lands Allocation</h3>
            <p className="text-xs text-zinc-500 mb-6">Investment distribution categorized by regional land blocks</p>
            
            <div className="space-y-4">
              {topPlots.length === 0 ? (
                <p className="text-sm text-zinc-500 italic text-center py-8">No current plantings allocated.</p>
              ) : (
                topPlots.map((plot, i) => {
                  const sharePct = stats.totalInvestmentAmount > 0 
                    ? (plot.amount / stats.totalInvestmentAmount) * 100 
                    : 0;
                  return (
                    <div key={i} className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-semibold text-zinc-300">{plot.name}</span>
                        <span className="font-bold text-white font-mono">{formatLKR(plot.amount)}</span>
                      </div>
                      <div className="w-full bg-zinc-800 h-2 rounded-full overflow-hidden border border-zinc-850">
                        <div 
                          style={{ width: `${sharePct}%` }}
                          className={`h-full rounded-full bg-gradient-to-r ${
                            i === 0 
                              ? 'from-[#014713] to-[#0da12c]' 
                              : i === 1 
                              ? 'from-indigo-600 to-violet-500' 
                              : 'from-teal-500 to-cyan-400'
                          }`}
                        />
                      </div>
                      <div className="flex justify-between text-[10px] text-zinc-500 font-mono">
                        <span>{plot.count} plots</span>
                        <span>{sharePct.toFixed(1)}% share</span>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-zinc-800 text-[11px] text-zinc-400 flex items-center justify-between font-mono">
            <span>Soil: Coconut, Sandalwood, Teak</span>
            <span className="text-emerald-400 font-bold bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20 text-[9px] uppercase">100% Organic Ceylon Soil</span>
          </div>
        </div>

      </div>

      {/* Leaderboards and Active Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top sales executives list */}
        <div className="bg-zinc-900 p-6 md:p-8 rounded-[2rem] border border-zinc-800 shadow-2xl">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="font-bold text-white font-sans">Top Producing Agents</h3>
              <p className="text-xs text-zinc-500 font-sans">Ranked by volume of direct investments secured</p>
            </div>
            <Award className="text-emerald-400" size={24} />
          </div>

          <div className="divide-y divide-zinc-800/60">
            {topAgents.length === 0 ? (
              <p className="text-sm text-zinc-500 italic text-center py-6">No sales logged in active period.</p>
            ) : (
              topAgents.map((agent, index) => (
                <div key={index} className="py-3.5 flex items-center justify-between group">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-zinc-800 text-zinc-200 border border-zinc-700/60 flex items-center justify-center font-bold text-xs">
                      {index + 1}
                    </div>
                    <div>
                      <h4 className="text-sm font-semibold text-zinc-100 group-hover:text-white transition-colors">{agent.name}</h4>
                      <p className="text-[11px] text-zinc-500 flex items-center gap-1 mt-0.5">
                        <Briefcase size={10} className="inline text-zinc-600" />
                        {agent.designation} • {agent.branch}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="text-sm font-bold text-white font-mono block">{formatLKR(agent.amount)}</span>
                    <span className="text-[9px] text-emerald-400 bg-emerald-500/10 px-1.5 py-0.5 rounded-full border border-emerald-500/20 font-bold uppercase tracking-wider block mt-1">Direct Commission Eligible</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Corporate Status Overview Board */}
        <div className="bg-zinc-900 p-6 md:p-8 rounded-[2rem] border border-zinc-800 shadow-2xl flex flex-col justify-between">
          <div>
            <h3 className="font-bold text-white mb-1 font-sans">Platform Status & Audit Log</h3>
            <p className="text-xs text-zinc-500 mb-4">Integrity stats of local Dexie.js database</p>

            <div className="grid grid-cols-2 gap-3 mb-6">
              <div className="bg-zinc-950 p-4 rounded-2xl border border-zinc-850">
                <span className="text-[9px] uppercase font-bold text-zinc-500 block font-mono tracking-widest">Local Data Integrity</span>
                <span className="text-xs font-bold text-emerald-400 flex items-center gap-1.5 mt-2">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.5)] animate-pulse inline-block" />
                  Active (IndexedDB)
                </span>
              </div>
              <div className="bg-zinc-950 p-4 rounded-2xl border border-zinc-850">
                <span className="text-[9px] uppercase font-bold text-zinc-500 block font-mono tracking-widest">Commission Engine</span>
                <span className="text-xs font-bold text-indigo-400 flex items-center gap-1.5 mt-2">
                  <span className="w-2 h-2 rounded-full bg-indigo-500 shadow-[0_0_10px_rgba(99,102,241,0.5)] animate-pulse inline-block" />
                  8-Tier Real-time
                </span>
              </div>
            </div>

            <h4 className="text-[10px] font-bold uppercase tracking-widest text-zinc-400 mb-3 font-mono">Hierarchy Roster Status</h4>
            <div className="text-xs divide-y divide-zinc-800/60">
              <div className="py-2.5 flex justify-between">
                <span className="text-zinc-400 font-sans">General Manager Tier</span>
                <span className="font-mono text-white font-bold">{employees.filter(e => e.designation === 'General Manager').length} active</span>
              </div>
              <div className="py-2.5 flex justify-between">
                <span className="text-zinc-400 font-sans">Regional / Zonal Managers</span>
                <span className="font-mono text-white font-bold">{employees.filter(e => e.designation === 'Regional Manager' || e.designation === 'Zonal Manager').length} active</span>
              </div>
              <div className="py-2.5 flex justify-between">
                <span className="text-zinc-400 font-sans">Entry Agent Roster</span>
                <span className="font-mono text-white font-bold">{employees.filter(e => e.designation === 'Sales Agent').length} active</span>
              </div>
            </div>
          </div>

          <div className="mt-6 p-4 bg-gradient-to-r from-zinc-950 to-zinc-900 rounded-2xl border border-zinc-800/80 flex items-center gap-3">
            <div className="p-2.5 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded-xl">
              <Award size={16} />
            </div>
            <p className="text-[11px] text-zinc-400 font-medium leading-relaxed">
              <strong>Need Monthly Reports?</strong> Head to the <span className="text-emerald-400 underline cursor-pointer hover:text-emerald-300" onClick={() => onNavigate('backup')}>Backup & Export</span> tab to generate beautifully styled corporate Excel files for print.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
