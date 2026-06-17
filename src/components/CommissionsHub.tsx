import React, { useState, useMemo } from 'react';
import type { Commission, Employee, Investment } from '../types';
import { DESIGNATIONS } from '../types';
import { 
  DollarSign, 
  Search, 
  Filter, 
  BadgeCent, 
  CheckCircle2, 
  X, 
  Calendar,
  Layers,
  ArrowUpRight,
  TrendingDown,
  AlertCircle
} from 'lucide-react';

interface CommissionsHubProps {
  commissions: Commission[];
  employees: Employee[];
  investments: Investment[];
  onMarkAsPaid: (id: number) => Promise<void>;
  onMarkAllAsPaid: (ids: number[]) => Promise<void>;
}

export default function CommissionsHub({
  commissions,
  employees,
  investments,
  onMarkAsPaid,
  onMarkAllAsPaid,
}: CommissionsHubProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('All');
  const [designationFilter, setDesignationFilter] = useState<string>('All');
  const [tierFilter, setTierFilter] = useState<'All' | 'Direct' | 'Indirect'>('All');

  // Mark status trigger
  const handlePayClick = async (c: Commission) => {
    if (!c.id) return;
    const confirm = window.confirm(`Mark Commission of Rs. ${c.amount.toLocaleString()} for ${employees.find(e => e.employeeId === c.employeeId)?.name || c.employeeId} as paid?`);
    if (!confirm) return;
    await onMarkAsPaid(c.id);
  };

  // Bulk payout triggers
  const handleBulkPayClick = async () => {
    const pendingIds = filteredCommissions
      .filter(c => c.status === 'Pending' && c.id)
      .map(c => c.id as number);

    if (pendingIds.length === 0) {
      alert('No pending commissions match the current filters.');
      return;
    }

    const confirm = window.confirm(`Clear and Mark ${pendingIds.length} matched pending commissions as PAID? Total payout: Rs. ${filteredCommissions.filter(c => c.status === 'Pending').reduce((sum, c) => sum + c.amount, 0).toLocaleString()}`);
    if (!confirm) return;
    await onMarkAllAsPaid(pendingIds);
  };

  // Find out if commission is Direct (the first receiver, who secured the sale) or Indirect (the managers overrides up the stream)
  const enrichedCommissions = useMemo(() => {
    return commissions.map(c => {
      const investment = investments.find(inv => inv.investmentId === c.investmentId);
      const employee = employees.find(emp => emp.employeeId === c.employeeId);
      
      let isDirect = false;
      if (investment) {
        // Direct commission if this receiver is indeed the logging agent on the investment contract itself
        isDirect = investment.agentId === c.employeeId;
      }

      return {
        ...c,
        isDirect,
        employeeName: employee ? employee.name : 'Unknown Employee',
        employeeBranch: employee ? employee.branch : 'Head Branch',
        investmentAmount: investment ? investment.investmentAmount : 0,
        plotDetails: investment ? investment.plotDetails : 'N/A',
      };
    });
  }, [commissions, investments, employees]);

  // Master filtered list
  const filteredCommissions = useMemo(() => {
    return enrichedCommissions.filter(c => {
      const term = searchTerm.toLowerCase();
      const matchSearch = 
        c.employeeId.toLowerCase().includes(term) ||
        c.employeeName.toLowerCase().includes(term) ||
        c.investmentId.toLowerCase().includes(term) ||
        c.plotDetails.toLowerCase().includes(term);

      const matchStatus = statusFilter === 'All' || c.status === statusFilter;
      const matchDesignation = designationFilter === 'All' || c.tier === designationFilter;
      
      let matchTier = true;
      if (tierFilter === 'Direct') matchTier = c.isDirect;
      else if (tierFilter === 'Indirect') matchTier = !c.isDirect;

      return matchSearch && matchStatus && matchDesignation && matchTier;
    });
  }, [enrichedCommissions, searchTerm, statusFilter, designationFilter, tierFilter]);

  // Overhead summaries
  const totals = useMemo(() => {
    const totalPaid = commissions.filter(c => c.status === 'Paid').reduce((sum, c) => sum + c.amount, 0);
    const totalPending = commissions.filter(c => c.status === 'Pending').reduce((sum, c) => sum + c.amount, 0);

    const directPaid = enrichedCommissions.filter(c => c.isDirect && c.status === 'Paid').reduce((sum, c) => sum + c.amount, 0);
    const directPending = enrichedCommissions.filter(c => c.isDirect && c.status === 'Pending').reduce((sum, c) => sum + c.amount, 0);
    
    const indirectPaid = enrichedCommissions.filter(c => !c.isDirect && c.status === 'Paid').reduce((sum, c) => sum + c.amount, 0);
    const indirectPending = enrichedCommissions.filter(c => !c.isDirect && c.status === 'Pending').reduce((sum, c) => sum + c.amount, 0);

    return {
      totalPaid,
      totalPending,
      directPaid,
      directPending,
      indirectPaid,
      indirectPending,
      totalOverhead: totalPaid + totalPending,
    };
  }, [commissions, enrichedCommissions]);

  // LKR Currency formatter
  const formatLKR = (amount: number) => {
    return new Intl.NumberFormat('en-LK', {
      style: 'currency',
      currency: 'LKR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount).replace('LKR', 'Rs.');
  };

  return (
    <div className="space-y-6">
      
      {/* Upper header */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4 bg-white p-4 rounded-xl border border-slate-100 shadow-sm">
        <div className="space-y-1">
          <h2 className="text-xl font-bold font-sans text-slate-900 flex items-center gap-2">
            <DollarSign className="text-emerald-700" size={24} />
            Commissions Clearance & overrides Hub
          </h2>
          <p className="text-xs text-slate-500 font-sans">
            Reconcile direct sales rewards, track managers indirect overrides up the pipeline, and clear pending payouts.
          </p>
        </div>
        
        <button
          onClick={handleBulkPayClick}
          className="flex items-center justify-center gap-1.5 px-4 py-2 bg-emerald-700 hover:bg-emerald-800 transition-colors text-white text-xs font-semibold rounded-lg shadow-sm"
        >
          <CheckCircle2 size={16} />
          Bulk reconcile Matched Pending
        </button>
      </div>

      {/* Grid of details summary breakdown */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">

        {/* Global Overview card */}
        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm space-y-1">
          <span className="text-[10px] uppercase font-bold text-slate-400 block font-mono">Commission Overhead Pool</span>
          <h3 className="text-2xl font-bold text-slate-900">{formatLKR(totals.totalOverhead)}</h3>
          <div className="flex justify-between items-center text-xs pt-3 mt-3 border-t border-slate-50 text-slate-500">
            <span>Cleared: <strong className="text-emerald-700">{formatLKR(totals.totalPaid)}</strong></span>
            <span>Pending: <strong className="text-amber-700">{formatLKR(totals.totalPending)}</strong></span>
          </div>
        </div>

        {/* Direct Commissions summary */}
        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm space-y-1">
          <div className="flex justify-between items-start">
            <div>
              <span className="text-[10px] uppercase font-bold text-slate-400 block font-mono">Direct Agent Sales Commission</span>
              <h3 className="text-2xl font-bold text-slate-900">{formatLKR(totals.directPaid + totals.directPending)}</h3>
            </div>
            <span className="text-[9px] bg-sky-50 text-sky-800 font-bold p-1 rounded font-mono">Rank 1 Agent Only</span>
          </div>
          <div className="flex justify-between items-center text-xs pt-3 mt-3 border-t border-slate-50 text-slate-500">
            <span>Paid: <strong className="text-slate-800">{formatLKR(totals.directPaid)}</strong></span>
            <span>Pending: <strong className="text-slate-800">{formatLKR(totals.directPending)}</strong></span>
          </div>
        </div>

        {/* Override Managers summary */}
        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm space-y-1">
          <div className="flex justify-between items-start">
            <div>
              <span className="text-[10px] uppercase font-bold text-slate-400 block font-mono">Manager Indirect Overrides</span>
              <h3 className="text-2xl font-bold text-slate-900">{formatLKR(totals.indirectPaid + totals.indirectPending)}</h3>
            </div>
            <span className="text-[9px] bg-violet-50 text-violet-800 font-bold p-1 rounded font-mono">Ranks 2-8 Command</span>
          </div>
          <div className="flex justify-between items-center text-xs pt-3 mt-3 border-t border-slate-50 text-slate-500">
            <span>Paid: <strong className="text-slate-800">{formatLKR(totals.indirectPaid)}</strong></span>
            <span>Pending: <strong className="text-slate-800">{formatLKR(totals.indirectPending)}</strong></span>
          </div>
        </div>

      </div>

      {/* Main Ledger controls and ledger details list */}
      <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm space-y-4">
        
        {/* Filter bars */}
        <div className="flex flex-wrap items-center gap-3 bg-slate-50 p-4 rounded-xl border border-slate-100">
          
          <div className="flex-1 min-w-[200px] relative">
            <Search className="absolute left-3 top-2.5 text-slate-400" size={16} />
            <input
              type="text"
              placeholder="Query by Employee ID, Name, Deed plot..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-9 pr-4 py-2 w-full text-xs border border-slate-200 rounded-lg bg-white focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Status Filter */}
            <div className="flex items-center gap-1.5 text-xs text-slate-600">
              <span className="font-semibold text-slate-500 uppercase text-[10px] font-mono">Status:</span>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="p-1.5 bg-white border border-slate-200 rounded-lg text-slate-700"
              >
                <option value="All">All statuses</option>
                <option value="Paid">Cleared (Paid)</option>
                <option value="Pending">Unpaid (Pending)</option>
              </select>
            </div>

            {/* Rank Filter */}
            <div className="flex items-center gap-1.5 text-xs text-slate-600">
              <span className="font-semibold text-slate-500 uppercase text-[10px] font-mono">Rank:</span>
              <select
                value={designationFilter}
                onChange={(e) => setDesignationFilter(e.target.value)}
                className="p-1.5 bg-white border border-slate-200 rounded-lg text-slate-700"
              >
                <option value="All">All Ceylon Ranks</option>
                {DESIGNATIONS.map(d => (
                  <option key={d} value={d}>{d}</option>
                ))}
              </select>
            </div>

            {/* Type Filter */}
            <div className="flex items-center gap-1.5 text-xs text-slate-600">
              <span className="font-semibold text-slate-500 uppercase text-[10px] font-mono">Marginal:</span>
              <select
                value={tierFilter}
                onChange={(e) => setTierFilter(e.target.value as any)}
                className="p-1.5 bg-white border border-slate-200 rounded-lg text-slate-700"
              >
                <option value="All">All (Direct + Indirect)</option>
                <option value="Direct">Direct Sales Only</option>
                <option value="Indirect">Manager Overrides Only</option>
              </select>
            </div>
          </div>

        </div>

        {/* Ledger grid table */}
        <div className="overflow-x-auto border border-slate-100 rounded-xl">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-100 text-slate-500 font-semibold font-mono">
                <th className="p-3">Beneficiary</th>
                <th className="p-3">Rank Designation</th>
                <th className="p-3">Class Type</th>
                <th className="p-3">Origin Deed info</th>
                <th className="p-3">Gross sales origin</th>
                <th className="p-3 text-right">Commission Due</th>
                <th className="p-3 text-center">Status</th>
                <th className="p-3 text-center">Clearance Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-sans">
              {filteredCommissions.map((c, i) => (
                <tr key={c.id || i} className="hover:bg-slate-50/50 transition-colors">
                  <td className="p-3">
                    <div className="font-bold text-slate-900">{c.employeeName}</div>
                    <div className="text-[10px] text-slate-400 font-mono">{c.employeeId} • {c.employeeBranch}</div>
                  </td>
                  <td className="p-3 text-slate-700 font-medium">{c.tier}</td>
                  <td className="p-3">
                    <span className={`inline-block px-1.5 py-0.5 rounded text-[10px] font-bold ${
                      c.isDirect 
                        ? 'bg-sky-50 text-sky-800 border border-sky-100' 
                        : 'bg-violet-50 text-violet-800 border border-violet-100'
                    }`}>
                      {c.isDirect ? 'Direct Sales' : 'Manager Override'}
                    </span>
                  </td>
                  <td className="p-3 font-mono">
                    <div className="font-bold text-slate-800">{c.investmentId}</div>
                    <div className="text-[9px] text-slate-400 line-clamp-1">{c.plotDetails}</div>
                  </td>
                  <td className="p-3 text-slate-800 font-medium font-mono">{formatLKR(c.investmentAmount)}</td>
                  <td className="p-3 font-bold font-mono text-emerald-900 text-right">{formatLKR(c.amount)}</td>
                  <td className="p-3 text-center">
                    <span className={`inline-block px-1.5 py-0.5 rounded text-[10px] font-semibold ${
                      c.status === 'Paid' ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-900'
                    }`}>
                      {c.status}
                    </span>
                  </td>
                  <td className="p-3 text-center">
                    {c.status === 'Pending' ? (
                      <button
                        id={`pay-btn-${c.id}`}
                        onClick={() => handlePayClick(c)}
                        className="px-2.5 py-1 bg-emerald-50 text-emerald-800 font-semibold hover:bg-emerald-100 border border-emerald-200 text-[10px] rounded transition-colors"
                      >
                        Payout Clear
                      </button>
                    ) : (
                      <span className="text-[10px] text-slate-400 flex items-center justify-center gap-1 font-semibold font-mono">
                        <CheckCircle2 size={11} className="text-emerald-700" />
                        Cleared {c.payoutDate}
                      </span>
                    )}
                  </td>
                </tr>
              ))}

              {filteredCommissions.length === 0 && (
                <tr>
                  <td colSpan={8} className="p-8 text-center text-slate-400 italic">No commission payouts match filter targets.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

      </div>

    </div>
  );
}
