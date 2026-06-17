import React, { useState, useMemo } from 'react';
import type { Investment, Investor, Employee, InstallmentType, Commission } from '../types';
import { 
  Plus, 
  Search, 
  TrendingUp, 
  Edit2, 
  Trash2, 
  AlertCircle, 
  X,
  Calendar,
  Users,
  MapPin,
  Map,
  BadgeCent,
  CheckCircle,
  FileSpreadsheet,
  Printer,
  ChevronDownSquare,
  DollarSign
} from 'lucide-react';

interface InvestmentsLedgerProps {
  investments: Investment[];
  investors: Investor[];
  employees: Employee[];
  commissions: Commission[];
  onAddInvestmentWithCommissions: (investment: Investment, commissions: Commission[]) => Promise<void>;
  onUpdateInvestmentWithCommissions: (investment: Investment, commissions: Commission[]) => Promise<void>;
  onDeleteInvestment: (id: number) => Promise<void>;
  onPrintDocument: (type: 'deed' | 'receipt', payload: { investment: Investment; investor: Investor; agent: Employee }) => void;
}

export default function InvestmentsLedger({
  investments,
  investors,
  employees,
  commissions,
  onAddInvestmentWithCommissions,
  onUpdateInvestmentWithCommissions,
  onDeleteInvestment,
  onPrintDocument,
}: InvestmentsLedgerProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedStatusFilter, setSelectedStatusFilter] = useState('All');
  const [selectedInvestmentId, setSelectedInvestmentId] = useState<string | null>(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingInvestment, setEditingInvestment] = useState<Investment | null>(null);

  // Form States
  const [investmentId, setInvestmentId] = useState('');
  const [investorId, setInvestorId] = useState('');
  const [agentId, setAgentId] = useState('');
  const [plotDetails, setPlotDetails] = useState('');
  const [investmentAmount, setInvestmentAmount] = useState<number>(0);
  const [durationMonths, setDurationMonths] = useState<number>(60);
  const [installmentType, setInstallmentType] = useState<InstallmentType>('One-Time');
  const [date, setDate] = useState(new Date().toISOString().substring(0, 10));
  const [status, setStatus] = useState<Investment['status']>('Active');
  const [planId, setPlanId] = useState<string>('custom');
  const [beneficiaryName, setBeneficiaryName] = useState('');
  const [beneficiaryPhone, setBeneficiaryPhone] = useState('');
  const [beneficiaryNicOrRelation, setBeneficiaryNicOrRelation] = useState('');
  const [nomineeName, setNomineeName] = useState('');
  const [nomineePhone, setNomineePhone] = useState('');
  const [nomineeNicOrRelation, setNomineeNicOrRelation] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const PLANS_LIST = [
    { id: 'custom', name: 'Custom Plantation Plan', minInvestment: 0, durationMonths: 60 },
    { id: 'elegance', name: 'Elegance Plan (Min. Rs. 100,000 | 12-Month | 40%)', minInvestment: 100000, durationMonths: 12 },
    { id: 'wisdom_plus', name: 'Wisdom Plus (Min. Rs. 500,000 | 36-Month | Multi-tier)', minInvestment: 500000, durationMonths: 36 },
    { id: 'golden_harvest', name: 'Golden Harvest Plan (Min. Rs. 0 | 60-Month | 25% + 55% Bonus)', minInvestment: 0, durationMonths: 60 }
  ];

  const handlePlanSelect = (selectedId: string) => {
    setPlanId(selectedId);
    if (selectedId !== 'custom') {
      const selectedPlan = PLANS_LIST.find(p => p.id === selectedId);
      if (selectedPlan) {
        setDurationMonths(selectedPlan.durationMonths);
        if (investmentAmount < selectedPlan.minInvestment) {
          setInvestmentAmount(selectedPlan.minInvestment);
        }
      }
    }
  };

  // Default rates for previewing commission prior to submit
  const COMMISSION_RATES: Record<string, number> = {
    'Sales Agent': 0.10,
    'Sales Consultant': 0.03,
    'Sales Executive': 0.02,
    'Branch Manager': 0.015,
    'Regional Manager': 0.01,
    'Zonal Manager': 0.0075,
    'Assistant General Manager': 0.005,
    'General Manager': 0.0025,
  };

  // Generate automated commissions array based on a given Agent and Amount
  const generateCommissionsList = (agentCode: string, amount: number, code: string, payDate: string): Commission[] => {
    const list: Commission[] = [];
    let currentAgent = employees.find(e => e.employeeId === agentCode);
    
    while (currentAgent) {
      if (currentAgent.status === 'Active') {
        const rate = COMMISSION_RATES[currentAgent.designation] || 0.01;
        const reward = Math.round(amount * rate);
        list.push({
          investmentId: code,
          employeeId: currentAgent.employeeId,
          tier: currentAgent.designation,
          amount: reward,
          payoutDate: payDate,
          status: 'Pending', // Pending payout until reconciled or marked paid
        });
      }
      
      if (currentAgent.reportingTo) {
        currentAgent = employees.find(e => e.employeeId === currentAgent!.reportingTo);
      } else {
        currentAgent = undefined;
      }
    }
    return list;
  };

  // Live Commission calculations reactive on input state changes!
  const previewCommissions = useMemo(() => {
    if (!agentId || investmentAmount <= 0) return [];
    return generateCommissionsList(agentId, investmentAmount, investmentId || 'PREVIEW', date);
  }, [agentId, investmentAmount, investmentId, date, employees]);

  // Form controls
  const generateNextInvestmentId = () => {
    if (investments.length === 0) return 'INV-PL-001';
    const ids = investments
      .map(i => parseInt(i.investmentId.replace(/[^\d]/g, ''), 10))
      .filter(num => !isNaN(num));
    if (ids.length === 0) return 'INV-PL-001';
    const nextNum = Math.max(...ids) + 1;
    return `INV-PL-${nextNum.toString().padStart(3, '0')}`;
  };

  const handleEditClick = (inv: Investment) => {
    setEditingInvestment(inv);
    setInvestmentId(inv.investmentId);
    setInvestorId(inv.investorId);
    setAgentId(inv.agentId);
    setPlotDetails(inv.plotDetails);
    setInvestmentAmount(inv.investmentAmount);
    setDurationMonths(inv.durationMonths);
    setInstallmentType(inv.installmentType);
    setDate(inv.date);
    setStatus(inv.status);
    setPlanId(inv.planId || 'custom');
    setBeneficiaryName(inv.beneficiaryName || '');
    setBeneficiaryPhone(inv.beneficiaryPhone || '');
    setBeneficiaryNicOrRelation(inv.beneficiaryNicOrRelation || '');
    setNomineeName(inv.nomineeName || '');
    setNomineePhone(inv.nomineePhone || '');
    setNomineeNicOrRelation(inv.nomineeNicOrRelation || '');
    setErrorMsg('');
    setShowAddForm(true);
  };

  const triggerAddForm = () => {
    handleResetForm();
    setInvestmentId(generateNextInvestmentId());
    
    // Auto select first investor and agent if available for better default UX
    if (investors.length > 0) setInvestorId(investors[0].investorId);
    if (employees.length > 0) setAgentId(employees.find(e => e.designation === 'Sales Agent')?.employeeId || employees[0].employeeId);
    setShowAddForm(true);
  };

  const handleResetForm = () => {
    setEditingInvestment(null);
    setInvestmentId('');
    setInvestorId('');
    setAgentId('');
    setPlotDetails('');
    setInvestmentAmount(0);
    setDurationMonths(60);
    setInstallmentType('One-Time');
    setDate(new Date().toISOString().substring(0, 10));
    setStatus('Active');
    setPlanId('custom');
    setBeneficiaryName('');
    setBeneficiaryPhone('');
    setBeneficiaryNicOrRelation('');
    setNomineeName('');
    setNomineePhone('');
    setNomineeNicOrRelation('');
    setErrorMsg('');
    setShowAddForm(false);
  };

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!investmentId || !investorId || !agentId || !plotDetails || investmentAmount <= 0) {
      setErrorMsg('All fields marked as * are strictly required, including a positive investment amount.');
      return;
    }

    const chosenPlanObj = PLANS_LIST.find(p => p.id === planId);
    if (chosenPlanObj && investmentAmount < chosenPlanObj.minInvestment) {
      setErrorMsg(`The chosen plan requires a minimum investment of ${formatLKR(chosenPlanObj.minInvestment)}.`);
      return;
    }

    if (!editingInvestment) {
      const exists = investments.some(i => i.investmentId.trim().toUpperCase() === investmentId.trim().toUpperCase());
      if (exists) {
        setErrorMsg(`Investment Plot Deed "${investmentId}" is already allocated.`);
        return;
      }
    }

    const payload: Investment = {
      ...(editingInvestment && { id: editingInvestment.id }),
      investmentId: investmentId.trim(),
      investorId,
      agentId,
      plotDetails: plotDetails.trim(),
      investmentAmount,
      durationMonths,
      installmentType,
      date,
      status,
      planId: planId || 'custom',
      beneficiaryName: beneficiaryName.trim(),
      beneficiaryPhone: beneficiaryPhone.trim(),
      beneficiaryNicOrRelation: beneficiaryNicOrRelation.trim(),
      nomineeName: nomineeName.trim(),
      nomineePhone: nomineePhone.trim(),
      nomineeNicOrRelation: nomineeNicOrRelation.trim(),
    };

    // Calculate commission records to persist simultaneously.
    // If Editing, we may want to recreate commission charts if the agent or price changed.
    const calculatedCommissions = generateCommissionsList(agentId, investmentAmount, investmentId, date);

    try {
      if (editingInvestment) {
        await onUpdateInvestmentWithCommissions(payload, calculatedCommissions);
      } else {
        await onAddInvestmentWithCommissions(payload, calculatedCommissions);
      }
      handleResetForm();
    } catch (err: any) {
      setErrorMsg(err.message || 'Operation aborted by local storage limits.');
    }
  };

  const handleDeleteClick = async (inv: Investment) => {
    if (!inv.id) return;
    const confirm = window.confirm(`Permanently remove Investment plot "${inv.investmentId}"? This will cancel corresponding pending hierarchy commissions.`);
    if (!confirm) return;
    await onDeleteInvestment(inv.id);
    if (selectedInvestmentId === inv.investmentId) {
      setSelectedInvestmentId(null);
    }
  };

  // Filtered selector
  const filteredInvestments = useMemo(() => {
    return investments.filter(inv => {
      const investor = investors.find(i => i.investorId === inv.investorId);
      const agent = employees.find(e => e.employeeId === inv.agentId);
      const investorName = investor ? investor.name.toLowerCase() : '';
      const agentName = agent ? agent.name.toLowerCase() : '';

      const term = searchTerm.toLowerCase();
      const matchesSearch = 
        inv.investmentId.toLowerCase().includes(term) ||
        inv.plotDetails.toLowerCase().includes(term) ||
        investorName.includes(term) ||
        agentName.includes(term);

      const matchesStatus = selectedStatusFilter === 'All' || inv.status === selectedStatusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [investments, investors, employees, searchTerm, selectedStatusFilter]);

  // Selected investment detail values
  const currentDetails = useMemo(() => {
    if (!selectedInvestmentId) return null;
    const inv = investments.find(i => i.investmentId === selectedInvestmentId);
    if (!inv) return null;
    const investor = investors.find(i => i.investorId === inv.investorId);
    const agent = employees.find(e => e.employeeId === inv.agentId);
    const linkedCommissions = commissions.filter(c => c.investmentId === inv.investmentId);

    return {
      investment: inv,
      investor,
      agent,
      linkedCommissions,
    };
  }, [selectedInvestmentId, investments, investors, employees, commissions]);

  // Format LKR Rupee representation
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
      
      {/* Controls header */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4 bg-white p-4 rounded-xl border border-slate-100 shadow-sm">
        <div className="space-y-1">
          <h2 className="text-xl font-bold font-sans text-slate-900 flex items-center gap-2">
            <TrendingUp className="text-emerald-700" size={24} />
            Investment plot Ledger
          </h2>
          <p className="text-xs text-slate-500 font-sans">
            Manage agricultural contracts, associate booking agents, assign physical block allocations, and print stakeholder certificates.
          </p>
        </div>
        <button
          id="btn-add-investment"
          onClick={triggerAddForm}
          className="flex items-center justify-center gap-1.5 px-4 py-2 bg-emerald-700 hover:bg-emerald-800 transition-colors text-white text-xs font-semibold rounded-lg shadow-sm"
        >
          <Plus size={16} />
          Allocate New Investment Plot
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* List of Investments plot */}
        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm lg:col-span-2 space-y-4">
          <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-3 border-b border-slate-50 pb-3">
            <h3 className="font-bold text-slate-950 text-sm tracking-wide font-sans">
              Ceylon soil Investments Registry
            </h3>
            
            <div className="flex items-center gap-2">
              <select
                value={selectedStatusFilter}
                onChange={(e) => setSelectedStatusFilter(e.target.value)}
                className="px-2.5 py-1.5 text-xs border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-600/50 bg-white font-mono"
              >
                <option value="All">All Statuses</option>
                <option value="Active">Active</option>
                <option value="Completed">Completed</option>
                <option value="Pending">Pending</option>
                <option value="Cancelled">Cancelled</option>
              </select>
            </div>
          </div>

          <div className="relative">
            <Search className="absolute left-3 top-2.5 text-slate-400" size={16} />
            <input
              type="text"
              placeholder="Search by Plot Deed Code, Client Name, Plot Location details..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-9 pr-4 py-2 w-full text-xs border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-600/50"
            />
          </div>

          <div className="overflow-x-auto border border-slate-100 rounded-xl">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-100 text-slate-500 font-semibold font-mono">
                  <th className="p-3">Deed Code</th>
                  <th className="p-3">Investor / Client</th>
                  <th className="p-3">Allocated plot Details</th>
                  <th className="p-3">Principal Value</th>
                  <th className="p-3">Terms</th>
                  <th className="p-3">Status</th>
                  <th className="p-3 text-center">Opt</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredInvestments.map(inv => {
                  const investorObj = investors.find(i => i.investorId === inv.investorId);
                  const isCurSelected = selectedInvestmentId === inv.investmentId;
                  return (
                    <tr
                      key={inv.investmentId}
                      onClick={() => setSelectedInvestmentId(inv.investmentId)}
                      className={`hover:bg-slate-50 cursor-pointer transition-colors ${
                        isCurSelected ? 'bg-emerald-50/40 text-emerald-900 font-medium' : ''
                      }`}
                    >
                      <td className="p-3 font-mono font-bold text-slate-900">
                        <div>{inv.investmentId}</div>
                        {inv.planId && inv.planId !== 'custom' && (
                          <div className={`mt-1 text-[9px] w-max px-1.5 py-0.5 rounded-full font-sans font-bold uppercase tracking-wide border ${
                            inv.planId === 'elegance'
                              ? 'bg-indigo-55/60 border-indigo-200 text-indigo-700'
                              : inv.planId === 'wisdom_plus'
                              ? 'bg-amber-55/60 border-amber-200 text-amber-700'
                              : 'bg-emerald-55/60 border-emerald-200 text-emerald-700'
                          }`}>
                            {inv.planId === 'elegance' && 'Elegance'}
                            {inv.planId === 'wisdom_plus' && 'Wisdom+'}
                            {inv.planId === 'golden_harvest' && 'Golden Harvest'}
                          </div>
                        )}
                      </td>
                      <td className="p-3">
                        <div className="font-semibold text-slate-900">{investorObj ? investorObj.name : 'Unassigned'}</div>
                        <div className="text-[10px] text-slate-400 font-mono">{inv.investorId}</div>
                      </td>
                      <td className="p-3">
                        <div className="text-slate-700 line-clamp-1">{inv.plotDetails}</div>
                        <div className="text-[9px] text-slate-400 flex items-center gap-1 font-sans">
                          <Calendar size={10} /> {inv.date}
                        </div>
                      </td>
                      <td className="p-3 font-bold text-slate-900">{formatLKR(inv.investmentAmount)}</td>
                      <td className="p-3">
                        <div className="text-slate-800">{inv.durationMonths}m</div>
                        <div className="text-[10px] text-slate-400">{inv.installmentType}</div>
                      </td>
                      <td className="p-3">
                        <span className={`inline-block px-1.5 py-0.5 rounded text-[10px] font-semibold ${
                          inv.status === 'Active' ? 'bg-emerald-50 text-emerald-700' :
                          inv.status === 'Completed' ? 'bg-indigo-50 text-indigo-700' :
                          inv.status === 'Pending' ? 'bg-amber-50 text-amber-700' : 'bg-rose-50 text-rose-700'
                        }`}>
                          {inv.status}
                        </span>
                      </td>
                      <td className="p-3 text-center flex justify-center gap-1" onClick={(e) => e.stopPropagation()}>
                        <button
                          id={`edit-inv-plot-${inv.investmentId}`}
                          onClick={() => handleEditClick(inv)}
                          className="p-1 text-slate-400 hover:text-emerald-700 hover:bg-emerald-50 rounded"
                          title="Edit Contract"
                        >
                          <Edit2 size={13} />
                        </button>
                        <button
                          id={`delete-inv-plot-${inv.investmentId}`}
                          onClick={() => handleDeleteClick(inv)}
                          className="p-1 text-slate-400 hover:text-rose-700 hover:bg-rose-50 rounded"
                          title="Delete Contract"
                        >
                          <Trash2 size={13} />
                        </button>
                      </td>
                    </tr>
                  );
                })}

                {filteredInvestments.length === 0 && (
                  <tr>
                    <td colSpan={7} className="p-8 text-center text-slate-400 italic">No investment entries match search/status selection.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Form panel / details panel */}
        <div className="space-y-6">
          
          {/* Form Modal overlay on action */}
          {showAddForm && (
            <div className="bg-white p-5 rounded-2xl border border-emerald-600/30 shadow-md space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-slate-50">
                <h3 className="font-bold text-slate-900 text-xs uppercase font-mono tracking-wider">
                  {editingInvestment ? '🛠️ Edit Investment contract' : '📝 Enter Investment Agreement'}
                </h3>
                <button 
                  onClick={handleResetForm}
                  className="p-1 hover:bg-slate-100 rounded text-slate-400"
                >
                  <X size={14} />
                </button>
              </div>

              {errorMsg && (
                <div className="p-3 bg-rose-50 text-rose-800 text-xs rounded-lg flex items-start gap-2 border border-rose-100">
                  <AlertCircle size={16} className="shrink-0 mt-0.5" />
                  <span>{errorMsg}</span>
                </div>
              )}

              <form onSubmit={onSubmit} className="space-y-4 text-xs font-sans">
                
                {/* Investment Deed unique Code */}
                <div>
                  <label className="block text-slate-600 font-semibold mb-1 font-mono">Investment plot Deed Code *</label>
                  <input
                    type="text"
                    required
                    value={investmentId}
                    onChange={(e) => setInvestmentId(e.target.value.toUpperCase())}
                    disabled={!!editingInvestment}
                    placeholder="INV-PL-001"
                    className="w-full p-2 border border-slate-200 rounded-lg text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-600/50 bg-slate-50 font-mono font-bold"
                  />
                </div>

                {/* Select Investment Yield Plan */}
                <div>
                  <label className="block text-slate-600 font-semibold mb-1">Select Investment Yield Plan *</label>
                  <select
                    value={planId}
                    onChange={(e) => handlePlanSelect(e.target.value)}
                    className="w-full p-2 border border-slate-200 rounded-lg text-slate-800 font-semibold bg-emerald-50/5 border-emerald-500/20 focus:outline-none focus:ring-2 focus:ring-emerald-600/50 font-sans"
                  >
                    {PLANS_LIST.map(p => (
                      <option key={p.id} value={p.id}>
                        {p.name}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Select Investor */}
                <div>
                  <label className="block text-slate-600 font-semibold mb-1">Select Registered Customer *</label>
                  <select
                    value={investorId}
                    onChange={(e) => setInvestorId(e.target.value)}
                    required
                    className="w-full p-2 border border-slate-200 rounded-lg text-slate-800 bg-white font-mono"
                  >
                    {investors.length === 0 ? (
                      <option value="">-- No Customers Registered first --</option>
                    ) : (
                      investors.map(i => (
                        <option key={i.investorId} value={i.investorId}>
                          {i.name} ({i.investorId} - {i.nic})
                        </option>
                      ))
                    )}
                  </select>
                </div>

                {/* Broker / Sales Agent */}
                <div>
                  <label className="block text-slate-600 font-semibold mb-1">Secured By (Sales Agent) *</label>
                  <select
                    value={agentId}
                    onChange={(e) => setAgentId(e.target.value)}
                    required
                    className="w-full p-2 border border-slate-200 rounded-lg text-slate-800 bg-white font-mono"
                  >
                    {employees.length === 0 ? (
                      <option value="">-- No active employees --</option>
                    ) : (
                      employees
                        .filter(e => e.status === 'Active')
                        .map(e => (
                          <option key={e.employeeId} value={e.employeeId}>
                            {e.name} ({e.designation} - {e.employeeId})
                          </option>
                        ))
                    )}
                  </select>
                </div>

                {/* physical land details */}
                <div>
                  <label className="block text-slate-600 font-semibold mb-1">Physical plot & Block details *</label>
                  <input
                    type="text"
                    required
                    value={plotDetails}
                    onChange={(e) => setPlotDetails(e.target.value)}
                    placeholder="Anuradhapura Block Z, Teak Lot 12"
                    className="w-full p-2 border border-slate-200 rounded-lg text-slate-800"
                  />
                </div>

                {/* Investment value (LKR) */}
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-slate-600 font-semibold mb-1">Investment Amount (Rs.) *</label>
                    <input
                      type="number"
                      required
                      min={100}
                      value={investmentAmount === 0 ? '' : investmentAmount}
                      onChange={(e) => setInvestmentAmount(Number(e.target.value))}
                      placeholder="e.g. 1500000"
                      className="w-full p-2 border border-slate-200 rounded-lg text-slate-800 font-semibold font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-600 font-semibold mb-1">Duration (Months) *</label>
                    <input
                      type="number"
                      required
                      min={12}
                      value={durationMonths}
                      onChange={(e) => setDurationMonths(Number(e.target.value))}
                      placeholder="60"
                      className="w-full p-2 border border-slate-200 rounded-lg text-slate-800 font-mono"
                    />
                  </div>
                </div>

                {/* Installment Types */}
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-slate-600 font-semibold mb-1">Payment Method *</label>
                    <select
                      value={installmentType}
                      onChange={(e) => setInstallmentType(e.target.value as InstallmentType)}
                      className="w-full p-2 border border-slate-200 rounded-lg text-slate-800 bg-white"
                    >
                      <option value="One-Time">One-Time Deposit</option>
                      <option value="Monthly">Monthly Installment</option>
                      <option value="Quarterly">Quarterly Installment</option>
                      <option value="Bi-Annual">Bi-Annual Installment</option>
                      <option value="Annual">Annual Installment</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-slate-600 font-semibold mb-1">Agreement Date *</label>
                    <input
                      type="date"
                      required
                      value={date}
                      onChange={(e) => setDate(e.target.value)}
                      className="w-full p-2 border border-slate-200 rounded-lg text-slate-800 font-mono"
                    />
                  </div>
                </div>

                {/* status */}
                <div>
                  <label className="block text-slate-600 font-semibold mb-1">Agreement Status</label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as Investment['status'])}
                    className="w-full p-2 border border-slate-200 rounded-lg text-slate-800 bg-white"
                  >
                    <option value="Active">Active / Registered</option>
                    <option value="Completed">Completed / Harvested</option>
                    <option value="Pending">Pending Audit</option>
                    <option value="Cancelled">Cancelled</option>
                  </select>
                </div>

                {/* Beneficiary & Nominee Details Group */}
                <div className="bg-slate-50 p-3 rounded-lg border border-slate-100 space-y-3">
                  <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wide block border-b border-slate-200/60 pb-1 font-mono">
                    👥 Beneficiary & Nominee Details
                  </span>
                  
                  <div className="space-y-2">
                    <span className="font-bold text-[10.5px] text-emerald-800 uppercase block">1. Beneficiary Information</span>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                      <div>
                        <label className="block text-slate-500 text-[10px] mb-0.5 font-semibold">Beneficiary Name</label>
                        <input
                          type="text"
                          value={beneficiaryName}
                          onChange={(e) => setBeneficiaryName(e.target.value)}
                          placeholder="Full Name"
                          className="w-full p-1.5 border border-slate-200 rounded text-slate-800 bg-white"
                        />
                      </div>
                      <div>
                        <label className="block text-slate-500 text-[10px] mb-0.5 font-semibold">Phone Number</label>
                        <input
                          type="text"
                          value={beneficiaryPhone}
                          onChange={(e) => setBeneficiaryPhone(e.target.value)}
                          placeholder="e.g. 0771234567"
                          className="w-full p-1.5 border border-slate-200 rounded text-slate-800 font-mono bg-white"
                        />
                      </div>
                      <div>
                        <label className="block text-slate-500 text-[10px] mb-0.5 font-semibold">NIC or Relationship</label>
                        <input
                          type="text"
                          value={beneficiaryNicOrRelation}
                          onChange={(e) => setBeneficiaryNicOrRelation(e.target.value)}
                          placeholder="e.g. Spouse"
                          className="w-full p-1.5 border border-slate-200 rounded text-slate-800 bg-white"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="space-y-2 pt-2 border-t border-slate-200/50">
                    <span className="font-bold text-[10.5px] text-emerald-800 uppercase block">2. Nominee Information</span>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                      <div>
                        <label className="block text-slate-500 text-[10px] mb-0.5 font-semibold">Nominee Name</label>
                        <input
                          type="text"
                          value={nomineeName}
                          onChange={(e) => setNomineeName(e.target.value)}
                          placeholder="Full Name"
                          className="w-full p-1.5 border border-slate-200 rounded text-slate-800 bg-white"
                        />
                      </div>
                      <div>
                        <label className="block text-slate-500 text-[10px] mb-0.5 font-semibold">Phone Number</label>
                        <input
                          type="text"
                          value={nomineePhone}
                          onChange={(e) => setNomineePhone(e.target.value)}
                          placeholder="e.g. 0771234567"
                          className="w-full p-1.5 border border-slate-200 rounded text-slate-800 font-mono bg-white"
                        />
                      </div>
                      <div>
                        <label className="block text-slate-500 text-[10px] mb-0.5 font-semibold">NIC or Relationship</label>
                        <input
                          type="text"
                          value={nomineeNicOrRelation}
                          onChange={(e) => setNomineeNicOrRelation(e.target.value)}
                          placeholder="e.g. Son"
                          className="w-full p-1.5 border border-slate-200 rounded text-slate-800 bg-white"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Live Commission allocation preview trace inside form! */}
                {previewCommissions.length > 0 && (
                  <div className="p-3 bg-slate-50 rounded-xl border border-dashed border-slate-200">
                    <span className="text-[10px] font-bold text-slate-400 block mb-2 uppercase font-mono tracking-wider">
                      Hierarchy Commission Preview
                    </span>
                    <div className="space-y-1.5 max-h-24 overflow-y-auto">
                      {previewCommissions.map(com => (
                        <div key={com.employeeId} className="flex justify-between items-center text-[10px]">
                          <span className="text-slate-600">
                            {employees.find(e => e.employeeId === com.employeeId)?.name} ({com.tier})
                          </span>
                          <span className="font-bold text-emerald-800 font-mono">
                            {formatLKR(com.amount)}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div className="flex gap-2">
                  <button
                    type="submit"
                    className="flex-1 p-2 bg-emerald-700 hover:bg-emerald-800 transition-colors text-white font-semibold rounded-lg text-xs"
                  >
                    {editingInvestment ? 'Apply Alterations' : 'Affix Plot Agreement'}
                  </button>
                  <button
                    type="button"
                    onClick={handleResetForm}
                    className="p-2 border border-slate-200 hover:bg-slate-50 transition-colors text-slate-600 rounded-lg text-xs"
                  >
                    Cancel
                  </button>
                </div>

              </form>
            </div>
          )}

          {/* Investment Dossier card */}
          {currentDetails ? (
            <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm space-y-4">
              <div className="pb-3 border-b border-slate-50 flex items-center justify-between">
                <h4 className="font-bold text-slate-900 text-sm">Agreement Dossier File</h4>
                <span className="text-xs font-bold font-mono text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded">
                  {currentDetails.investment.investmentId}
                </span>
              </div>

              <div className="space-y-3 text-xs">
                <div>
                  <span className="text-[10px] uppercase font-bold text-slate-400 block font-mono">Allocated land Details</span>
                  <p className="font-bold text-slate-900 leading-tight mt-0.5">
                    {currentDetails.investment.plotDetails}
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <span className="text-[10px] uppercase font-bold text-slate-400 block font-mono">Investment value</span>
                    <span className="font-bold text-emerald-900 text-sm">{formatLKR(currentDetails.investment.investmentAmount)}</span>
                  </div>
                  <div>
                    <span className="text-[10px] uppercase font-bold text-slate-400 block font-mono">Agreement Date</span>
                    <span className="text-slate-800 font-mono font-medium">{currentDetails.investment.date}</span>
                  </div>
                </div>

                {currentDetails.investment.planId && currentDetails.investment.planId !== 'custom' && (
                  <div className="bg-emerald-50/50 border border-emerald-100/50 p-2.5 rounded-lg">
                    <span className="text-[10px] uppercase font-bold text-slate-400 block font-mono">Agricultural Plantation Plan</span>
                    <span className="font-bold text-emerald-800 text-xs">
                      {currentDetails.investment.planId === 'elegance' && 'Elegance Plan (12m | 40% Annual Yield)'}
                      {currentDetails.investment.planId === 'wisdom_plus' && 'Wisdom Plus Plan (36m | multi-tier installment yield)'}
                      {currentDetails.investment.planId === 'golden_harvest' && 'Golden Harvest Plan (60m | 25% Yield + 55% Accumulated Bonus)'}
                    </span>
                  </div>
                )}

                <div className="grid grid-cols-2 gap-2 bg-slate-50 p-2.5 rounded-lg border border-slate-100">
                  <div>
                    <span className="text-[10px] text-slate-400 block font-mono">Payout Duration</span>
                    <span className="font-medium text-slate-800">{currentDetails.investment.durationMonths} Months</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 block font-mono">Installment Type</span>
                    <span className="font-medium text-slate-800">{currentDetails.investment.installmentType}</span>
                  </div>
                </div>

                {/* Associated client */}
                <div className="border-t border-slate-50 pt-2">
                  <span className="text-[10px] uppercase font-bold text-slate-400 block font-mono">Associated Investor</span>
                  <p className="font-bold text-slate-900 mt-0.5">
                    {currentDetails.investor ? currentDetails.investor.name : 'Unknown Investor'}
                  </p>
                  <p className="text-[10px] font-mono text-slate-400 mt-0.5">
                    NIC: {currentDetails.investor ? currentDetails.investor.nic : 'N/A'} • ID: {currentDetails.investment.investorId}
                  </p>
                </div>

                {/* Associated agent */}
                <div>
                  <span className="text-[10px] uppercase font-bold text-slate-400 block font-mono">Reporting Sales Agent</span>
                  <p className="font-semibold text-slate-800 mt-0.5">
                    {currentDetails.agent ? currentDetails.agent.name : 'Unknown Employee'}
                  </p>
                  <p className="text-[10px] text-slate-500">
                    Designation: {currentDetails.agent ? currentDetails.agent.designation : 'N/A'} • Branch: {currentDetails.agent ? currentDetails.agent.branch : 'N/A'}
                  </p>
                </div>

                {/* Beneficiary & Nominee Dossier Details */}
                {(currentDetails.investment.beneficiaryName || currentDetails.investment.nomineeName) && (
                  <div className="border-t border-slate-50 pt-2 space-y-2">
                    <span className="text-[10px] uppercase font-bold text-slate-400 block font-mono">👥 Beneficiaries & Nominees</span>
                    <div className="grid grid-cols-2 gap-2 bg-emerald-50/20 p-2 rounded-lg border border-emerald-500/10">
                      <div>
                        <span className="text-[9px] uppercase font-bold text-emerald-800 block">Beneficiary</span>
                        {currentDetails.investment.beneficiaryName ? (
                          <div className="space-y-0.5 mt-0.5">
                            <p className="font-bold text-slate-900 truncate">{currentDetails.investment.beneficiaryName}</p>
                            {currentDetails.investment.beneficiaryPhone && (
                              <p className="text-[9px] font-mono text-slate-500">{currentDetails.investment.beneficiaryPhone}</p>
                            )}
                            {currentDetails.investment.beneficiaryNicOrRelation && (
                              <p className="text-[9px] text-slate-500 italic">[{currentDetails.investment.beneficiaryNicOrRelation}]</p>
                            )}
                          </div>
                        ) : (
                          <p className="text-slate-400 italic text-[10px] mt-0.5">Not specified</p>
                        )}
                      </div>
                      <div className="border-l border-emerald-500/10 pl-2">
                        <span className="text-[9px] uppercase font-bold text-emerald-800 block">Nominee</span>
                        {currentDetails.investment.nomineeName ? (
                          <div className="space-y-0.5 mt-0.5">
                            <p className="font-bold text-slate-900 truncate">{currentDetails.investment.nomineeName}</p>
                            {currentDetails.investment.nomineePhone && (
                              <p className="text-[9px] font-mono text-slate-500">{currentDetails.investment.nomineePhone}</p>
                            )}
                            {currentDetails.investment.nomineeNicOrRelation && (
                              <p className="text-[9px] text-slate-500 italic">[{currentDetails.investment.nomineeNicOrRelation}]</p>
                            )}
                          </div>
                        ) : (
                          <p className="text-slate-400 italic text-[10px] mt-0.5">Not specified</p>
                        )}
                      </div>
                    </div>
                  </div>
                )}

                {/* Print commands list */}
                <div className="border-t border-slate-100 pt-4 space-y-2">
                  <h5 className="font-bold text-slate-800 text-xs uppercase font-mono tracking-wider">
                    🖨️ Physical Document Engine
                  </h5>
                  
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      id="btn-print-certificate"
                      onClick={() => {
                        if (currentDetails.investor && currentDetails.agent) {
                          onPrintDocument('deed', {
                            investment: currentDetails.investment,
                            investor: currentDetails.investor,
                            agent: currentDetails.agent
                          });
                        } else {
                          alert("Select a valid investor and active agent associated with this plot.");
                        }
                      }}
                      className="p-2 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 transition-colors rounded-lg text-emerald-800 font-semibold flex items-center justify-center gap-1.5"
                    >
                      <Printer size={13} />
                      Print Certificate
                    </button>
                    <button
                      id="btn-print-receipt"
                      onClick={() => {
                        if (currentDetails.investor && currentDetails.agent) {
                          onPrintDocument('receipt', {
                            investment: currentDetails.investment,
                            investor: currentDetails.investor,
                            agent: currentDetails.agent
                          });
                        } else {
                          alert("Ensure valid investor and active agent associated with this plot.");
                        }
                      }}
                      className="p-2 bg-slate-50 hover:bg-slate-100 border border-slate-200 transition-colors rounded-lg text-slate-800 font-semibold flex items-center justify-center gap-1.5"
                    >
                      <Printer size={13} />
                      Generate Receipt
                    </button>
                  </div>
                </div>

                {/* Linked Commissions Table */}
                <div className="border-t border-slate-100 pt-4 space-y-2.5">
                  <h5 className="font-bold text-slate-800 text-xs flex items-center gap-1">
                    <BadgeCent size={14} className="text-emerald-700" />
                    Distributed Commissions ({currentDetails.linkedCommissions.length} Tiers)
                  </h5>

                  <div className="space-y-1.5 max-h-40 overflow-y-auto">
                    {currentDetails.linkedCommissions.map(com => (
                      <div key={com.id || com.employeeId} className="p-2 bg-slate-50 rounded-lg border border-slate-100 flex items-center justify-between text-[11px] font-sans">
                        <div>
                          <div className="font-semibold text-slate-900">
                            {employees.find(e => e.employeeId === com.employeeId)?.name || com.employeeId}
                          </div>
                          <div className="text-[10px] text-slate-400 font-mono font-medium">
                            {com.tier} • ({com.employeeId})
                          </div>
                        </div>
                        <div className="text-right">
                          <span className="font-bold text-emerald-800 font-mono block">{formatLKR(com.amount)}</span>
                          <span className={`inline-block text-[9px] px-1 rounded ${
                            com.status === 'Paid' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                          }`}>
                            {com.status}
                          </span>
                        </div>
                      </div>
                    ))}
                    {currentDetails.linkedCommissions.length === 0 && (
                      <p className="text-[11px] text-slate-400 italic text-center py-2">No trace commissions generated. Verify agent active status.</p>
                    )}
                  </div>
                </div>

              </div>
            </div>
          ) : (
            <div className="bg-slate-50 p-6 rounded-2xl border border-dashed border-slate-200 text-center text-slate-400 text-xs space-y-2">
              <TrendingUp size={28} className="mx-auto text-slate-300" />
              <p>Pick a plot agreement ledger code to view comprehensive terms, client relations, and commissions hierarchy breakdown files.</p>
            </div>
          )}

        </div>

      </div>

    </div>
  );
}
