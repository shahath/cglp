import React, { useState, useMemo } from 'react';
import type { Investor, Investment } from '../types';
import { 
  Plus, 
  Search, 
  UserCheck, 
  Edit2, 
  Trash2, 
  AlertCircle, 
  X,
  CreditCard,
  Phone,
  Mail,
  MapPin,
  Calendar,
  Briefcase,
  TreeDeciduous
} from 'lucide-react';

interface InvestorsListProps {
  investors: Investor[];
  investments: Investment[];
  onAddInvestor: (inv: Investor) => Promise<void>;
  onUpdateInvestor: (inv: Investor) => Promise<void>;
  onDeleteInvestor: (id: number) => Promise<void>;
}

export default function InvestorsList({
  investors,
  investments,
  onAddInvestor,
  onUpdateInvestor,
  onDeleteInvestor,
}: InvestorsListProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedInvestorId, setSelectedInvestorId] = useState<string | null>(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingInvestor, setEditingInvestor] = useState<Investor | null>(null);

  // Form states
  const [investorId, setInvestorId] = useState('');
  const [nic, setNic] = useState('');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [address, setAddress] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const generateNextInvestorId = () => {
    if (investors.length === 0) return 'INV1001';
    const ids = investors
      .map(i => parseInt(i.investorId.replace(/[^\d]/g, ''), 10))
      .filter(num => !isNaN(num));
    if (ids.length === 0) return 'INV1001';
    const nextNum = Math.max(...ids) + 1;
    return `INV${nextNum}`;
  };

  const handleEditClick = (inv: Investor) => {
    setEditingInvestor(inv);
    setInvestorId(inv.investorId);
    setNic(inv.nic);
    setName(inv.name);
    setPhone(inv.phone);
    setEmail(inv.email);
    setAddress(inv.address || '');
    setErrorMsg('');
    setShowAddForm(true);
  };

  const triggerAddForm = () => {
    handleResetForm();
    setInvestorId(generateNextInvestorId());
    setShowAddForm(true);
  };

  const handleResetForm = () => {
    setEditingInvestor(null);
    setInvestorId('');
    setNic('');
    setName('');
    setPhone('');
    setEmail('');
    setAddress('');
    setErrorMsg('');
    setShowAddForm(false);
  };

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!investorId || !nic || !name || !phone) {
      setErrorMsg('Unique ID, NIC code, Full Name and Primary Phone are absolutely required.');
      return;
    }

    // Duplicate check
    if (!editingInvestor) {
      const idExists = investors.some(inv => inv.investorId.trim().toUpperCase() === investorId.trim().toUpperCase());
      if (idExists) {
        setErrorMsg(`Investor Code "${investorId}" exists in Ceylon records.`);
        return;
      }
      const nicExists = investors.some(inv => inv.nic.trim() === nic.trim());
      if (nicExists) {
        setErrorMsg(`An investor with NIC "${nic}" is already registered.`);
        return;
      }
    }

    const payload: Investor = {
      ...(editingInvestor && { id: editingInvestor.id }),
      investorId: investorId.trim(),
      nic: nic.trim(),
      name: name.trim(),
      phone: phone.trim(),
      email: email.trim(),
      address: address.trim(),
    };

    try {
      if (editingInvestor) {
        await onUpdateInvestor(payload);
      } else {
        await onAddInvestor(payload);
      }
      handleResetForm();
    } catch (err: any) {
      setErrorMsg(err.message || 'Database error occurred. Please refresh components.');
    }
  };

  const handleDeleteClick = async (inv: Investor) => {
    if (!inv.id) return;
    
    // Check if this investor has active plots linked
    const linkedPlots = investments.filter(i => i.investorId === inv.investorId);
    if (linkedPlots.length > 0) {
      alert(`Cannot delete customer "${inv.name}". They are currently registered to ${linkedPlots.length} agricultural land plot(s). Cancel or delete linked investments first.`);
      return;
    }

    const confirm = window.confirm(`Confirm remove "${inv.name}" from customer lists? This action is offline-permanent.`);
    if (!confirm) return;

    await onDeleteInvestor(inv.id);
    if (selectedInvestorId === inv.investorId) {
      setSelectedInvestorId(null);
    }
  };

  // Search filter
  const filteredInvestors = useMemo(() => {
    return investors.filter(inv => {
      const term = searchTerm.toLowerCase();
      return (
        inv.name.toLowerCase().includes(term) ||
        inv.investorId.toLowerCase().includes(term) ||
        inv.nic.toLowerCase().includes(term) ||
        inv.phone.includes(term) ||
        (inv.email && inv.email.toLowerCase().includes(term))
      );
    });
  }, [investors, searchTerm]);

  // Selected investor active lands list
  const activePlotsOfSelected = useMemo(() => {
    if (!selectedInvestorId) return [];
    return investments.filter(i => i.investorId === selectedInvestorId);
  }, [selectedInvestorId, investments]);

  // Format monetary amounts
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
      
      {/* Upper header action bar */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4 bg-white p-4 rounded-xl border border-slate-100 shadow-sm">
        <div className="space-y-1">
          <h2 className="text-xl font-bold font-sans text-slate-900 flex items-center gap-2">
            <UserCheck className="text-emerald-700" size={24} />
            Customer Registry & Investors
          </h2>
          <p className="text-xs text-slate-500 font-sans">
            File records for individual plantation stakeholders and track their respective land lots.
          </p>
        </div>
        <button
          id="btn-add-investor"
          onClick={triggerAddForm}
          className="flex items-center justify-center gap-1.5 px-4 py-2 bg-emerald-700 hover:bg-emerald-800 transition-colors text-white text-xs font-semibold rounded-lg shadow-sm"
        >
          <Plus size={16} />
          Register Investor Profile
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* Directory column list */}
        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-50 pb-3">
            <h3 className="font-bold text-slate-950 text-sm tracking-wide">
              Ceylon Green Customer Directory
            </h3>
            <span className="text-xs text-slate-500 font-mono font-medium">Total: {investors.length} Profiles</span>
          </div>

          <div className="relative">
            <Search className="absolute left-3 top-2.5 text-slate-400" size={16} />
            <input
              type="text"
              placeholder="Query with NIC, phone number, name or customer ID code..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-9 pr-4 py-2 w-full text-xs border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-600/50"
            />
          </div>

          <div className="overflow-x-auto border border-slate-100 rounded-xl">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-100 text-slate-500 font-semibold font-mono">
                  <th className="p-3">Customer Code</th>
                  <th className="p-3">Investor Name</th>
                  <th className="p-3">National NIC</th>
                  <th className="p-3">Primary Contact</th>
                  <th className="p-3 text-center">Manage</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredInvestors.map(inv => {
                  const isSelected = selectedInvestorId === inv.investorId;
                  const plotCount = investments.filter(i => i.investorId === inv.investorId).length;
                  return (
                    <tr 
                      key={inv.investorId}
                      onClick={() => setSelectedInvestorId(inv.investorId)}
                      className={`hover:bg-slate-50 cursor-pointer transition-colors ${
                        isSelected ? 'bg-emerald-50/40 text-emerald-900 font-medium' : ''
                      }`}
                    >
                      <td className="p-3 font-mono font-bold text-slate-900">{inv.investorId}</td>
                      <td className="p-3">
                        <div className="font-bold text-slate-900">{inv.name}</div>
                        <div className="text-[10px] text-slate-400">{inv.email || 'No email registered'}</div>
                      </td>
                      <td className="p-3 font-mono text-slate-600">{inv.nic}</td>
                      <td className="p-3">
                        <div className="text-slate-800">{inv.phone}</div>
                        {plotCount > 0 && (
                          <span className="text-[9px] bg-emerald-100 text-emerald-800 px-1 py-0.2 rounded inline-block mt-0.5 font-semibold">
                            {plotCount} active lot(s)
                          </span>
                        )}
                      </td>
                      <td className="p-3 text-center flex justify-center gap-1.5" onClick={(e) => e.stopPropagation()}>
                        <button 
                          id={`edit-inv-${inv.investorId}`}
                          onClick={() => handleEditClick(inv)}
                          className="p-1 text-slate-400 hover:text-emerald-700 hover:bg-emerald-50 rounded"
                          title="Edit Customer Profile"
                        >
                          <Edit2 size={13} />
                        </button>
                        <button 
                          id={`delete-inv-${inv.investorId}`}
                          onClick={() => handleDeleteClick(inv)}
                          className="p-1 text-slate-400 hover:text-rose-700 hover:bg-rose-50 rounded"
                          title="Delete Customer Profile"
                        >
                          <Trash2 size={13} />
                        </button>
                      </td>
                    </tr>
                  );
                })}

                {filteredInvestors.length === 0 && (
                  <tr>
                    <td colSpan={5} className="p-8 text-center text-slate-400 italic">No Registered Investors match search keywords.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Sidebar file info and creation forms */}
        <div className="space-y-6">
          
          {/* Form container */}
          {showAddForm && (
            <div className="bg-white p-5 rounded-2xl border border-emerald-600/30 shadow-md space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-slate-50">
                <h3 className="font-bold text-slate-900 text-xs uppercase font-mono tracking-wider">
                  {editingInvestor ? '🛠️ Edit Customer Ledger' : '📝 Add Customer Profile'}
                </h3>
                <button 
                  onClick={handleResetForm}
                  className="p-1 hover:bg-slate-100 rounded text-slate-400"
                >
                  <X size={14} />
                </button>
              </div>

              {errorMsg && (
                <div className="p-3 bg-rose-55 text-rose-800 text-xs rounded-lg flex items-start gap-2 border border-rose-100 bg-rose-50">
                  <AlertCircle size={16} className="shrink-0 mt-0.5" />
                  <span>{errorMsg}</span>
                </div>
              )}

              <form onSubmit={onSubmit} className="space-y-4 text-xs font-sans">
                
                {/* Investor ID */}
                <div>
                  <label className="block text-slate-600 font-semibold mb-1 font-mono">Customer Code *</label>
                  <input
                    type="text"
                    required
                    value={investorId}
                    onChange={(e) => setInvestorId(e.target.value.toUpperCase())}
                    disabled={!!editingInvestor}
                    placeholder="INV1001"
                    className="w-full p-2 border border-slate-200 rounded-lg text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-600/50 bg-slate-50 font-mono font-bold"
                  />
                </div>

                {/* NIC */}
                <div>
                  <label className="block text-slate-600 font-semibold mb-1 font-mono">NIC Code (Identity Card) *</label>
                  <input
                    type="text"
                    required
                    value={nic}
                    onChange={(e) => setNic(e.target.value)}
                    placeholder="e.g., 197812345678"
                    className="w-full p-2 border border-slate-200 rounded-lg text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-600/50 font-mono"
                  />
                </div>

                {/* Name */}
                <div>
                  <label className="block text-slate-600 font-semibold mb-1">Full Corporate Name *</label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Prof. Nelum Rajapakse"
                    className="w-full p-2 border border-slate-200 rounded-lg text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-600/50"
                  />
                </div>

                {/* Contact metrics */}
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-slate-600 font-semibold mb-1">Phone Number *</label>
                    <input
                      type="text"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="07xxxxxxxx"
                      className="w-full p-2 border border-slate-200 rounded-lg text-slate-800 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-600 font-semibold mb-1">Email</label>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="nelum@gmail.com"
                      className="w-full p-2 border border-slate-200 rounded-lg text-slate-800 focus:outline-none"
                    />
                  </div>
                </div>

                {/* Address lines */}
                <div>
                  <label className="block text-slate-600 font-semibold mb-1">Physical Address</label>
                  <textarea
                    rows={2}
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="Residential address in Sri Lanka"
                    className="w-full p-2 border border-slate-200 rounded-lg text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-600/50 resize-none"
                  />
                </div>

                <div className="flex gap-2">
                  <button
                    type="submit"
                    className="flex-1 p-2 bg-emerald-700 hover:bg-emerald-800 transition-colors text-white font-semibold rounded-lg text-xs"
                  >
                    {editingInvestor ? 'Apply Modifications' : 'Register Customer'}
                  </button>
                  <button
                    type="button"
                    onClick={handleResetForm}
                    className="p-2 border border-slate-200 text-slate-600 rounded-lg hover:bg-slate-50 transition-colors text-xs"
                  >
                    Cancel
                  </button>
                </div>

              </form>
            </div>
          )}

          {/* Customer File Inspection */}
          {selectedInvestorId ? (
            <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm space-y-4">
              {(() => {
                const customer = investors.find(i => i.investorId === selectedInvestorId);
                if (!customer) return <p className="text-xs text-slate-400">File not found.</p>;
                return (
                  <>
                    <div className="pb-3 border-b border-slate-50 flex items-center justify-between">
                      <h4 className="font-bold text-slate-900 text-sm">Customer Profile Card</h4>
                      <span className="text-[10px] font-bold font-mono text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded">
                        {customer.investorId}
                      </span>
                    </div>

                    <div className="space-y-2.5 text-xs">
                      <div>
                        <span className="text-[10px] uppercase font-bold text-slate-400 block font-mono">Full Name</span>
                        <p className="font-bold text-slate-900 text-sm">{customer.name}</p>
                      </div>

                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <span className="text-[10px] uppercase font-bold text-slate-400 block font-mono">National NIC</span>
                          <span className="font-mono text-slate-800">{customer.nic}</span>
                        </div>
                        <div>
                          <span className="text-[10px] uppercase font-bold text-slate-400 block font-mono">Phone contact</span>
                          <span className="text-slate-800">{customer.phone}</span>
                        </div>
                      </div>

                      {customer.email && (
                        <div>
                          <span className="text-[10px] uppercase font-bold text-slate-400 block font-mono">Email contact</span>
                          <span className="text-slate-800">{customer.email}</span>
                        </div>
                      )}

                      {customer.address && (
                        <div>
                          <span className="text-[10px] uppercase font-bold text-slate-400 block font-mono">Physical Address</span>
                          <p className="text-slate-700 bg-slate-50 p-2 rounded border border-slate-100 text-[11px] leading-relaxed">
                            {customer.address}
                          </p>
                        </div>
                      )}
                    </div>

                    <div className="border-t border-slate-100 pt-4 space-y-3">
                      <h5 className="font-bold text-slate-800 text-xs flex items-center gap-1">
                        <TreeDeciduous size={14} className="text-emerald-700" />
                        Acquired Lands & Blocks ({activePlotsOfSelected.length})
                      </h5>

                      <div className="space-y-2 max-h-40 overflow-y-auto">
                        {activePlotsOfSelected.map(plot => (
                          <div key={plot.investmentId} className="p-2.5 bg-slate-50 rounded-xl border border-slate-150 flex flex-col justify-between text-[11px]">
                            <div className="flex justify-between font-mono font-bold text-slate-900 mb-1">
                              <span>{plot.investmentId}</span>
                              <span className="text-emerald-800">{formatLKR(plot.investmentAmount)}</span>
                            </div>
                            <p className="text-slate-600 line-clamp-1">{plot.plotDetails}</p>
                            <div className="flex justify-between items-center text-[10px] text-slate-400 mt-1 font-mono">
                              <span>Instalment: {plot.installmentType}</span>
                              <span className="bg-emerald-100 text-emerald-800 px-1 rounded-full font-semibold">{plot.status}</span>
                            </div>
                          </div>
                        ))}

                        {activePlotsOfSelected.length === 0 && (
                          <p className="text-xs text-slate-400 italic text-center py-4">This profile does not own any plots currently.</p>
                        )}
                      </div>
                    </div>
                  </>
                );
              })()}
            </div>
          ) : (
            <div className="bg-slate-50 p-6 rounded-2xl border border-dashed border-slate-200 text-center text-slate-400 text-xs space-y-2">
              <UserCheck size={28} className="mx-auto text-slate-300" />
              <p>Identify an investor inside the directory list to examine contact dossiers, physical location metrics, and acquired Ceylon soil plots.</p>
            </div>
          )}

        </div>

      </div>

    </div>
  );
}
