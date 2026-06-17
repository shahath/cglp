import React, { useState, useMemo } from 'react';
import type { Employee, Designation, Investment } from '../types';
import { DESIGNATIONS, DESIGNATION_RANK } from '../types';
import { 
  Users, 
  Plus, 
  Search, 
  Edit2, 
  Trash2, 
  ChevronRight, 
  ChevronDown, 
  Network, 
  Check, 
  AlertCircle,
  Briefcase,
  MapPin,
  X,
  TrendingDown,
  ChevronDownSquare,
  DollarSign
} from 'lucide-react';

interface HierarchyExplorerProps {
  employees: Employee[];
  investments: Investment[];
  onAddEmployee: (emp: Employee) => Promise<void>;
  onUpdateEmployee: (emp: Employee) => Promise<void>;
  onDeleteEmployee: (id: number) => Promise<void>;
}

export default function HierarchyExplorer({
  employees,
  investments,
  onAddEmployee,
  onUpdateEmployee,
  onDeleteEmployee,
}: HierarchyExplorerProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedDesignation, setSelectedDesignation] = useState<string>('All');
  const [editingEmployee, setEditingEmployee] = useState<Employee | null>(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [selectedEmployeeId, setSelectedEmployeeId] = useState<string | null>(null);

  // New Employee Form State
  const [employeeId, setEmployeeId] = useState('');
  const [name, setName] = useState('');
  const [designation, setDesignation] = useState<Designation>('Sales Agent');
  const [reportingTo, setReportingTo] = useState('');
  const [branch, setBranch] = useState('Colombo Branch');
  const [status, setStatus] = useState<'Active' | 'Inactive'>('Active');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  // Form setup for Edit Mode
  const handleEditClick = (emp: Employee) => {
    setEditingEmployee(emp);
    setEmployeeId(emp.employeeId);
    setName(emp.name);
    setDesignation(emp.designation);
    setReportingTo(emp.reportingTo || '');
    setBranch(emp.branch);
    setStatus(emp.status);
    setPhone(emp.phone || '');
    setEmail(emp.email || '');
    setErrorMsg('');
    setShowAddForm(true);
  };

  const handleResetForm = () => {
    setEditingEmployee(null);
    setEmployeeId('');
    setName('');
    setDesignation('Sales Agent');
    setReportingTo('');
    setBranch('Colombo Branch');
    setStatus('Active');
    setPhone('');
    setEmail('');
    setErrorMsg('');
    setShowAddForm(false);
  };

  const generateNextEmployeeId = () => {
    if (employees.length === 0) return 'EMP001';
    const ids = employees
      .map(e => parseInt(e.employeeId.replace(/[^\d]/g, ''), 10))
      .filter(num => !isNaN(num));
    if (ids.length === 0) return 'EMP001';
    const nextNum = Math.max(...ids) + 1;
    return `EMP${nextNum.toString().padStart(3, '0')}`;
  };

  const triggerAddForm = () => {
    handleResetForm();
    setEmployeeId(generateNextEmployeeId());
    setShowAddForm(true);
  };

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!employeeId || !name) {
      setErrorMsg('Employee ID and Full Name are strictly required.');
      return;
    }

    // Check duplicate ID (if creating new)
    if (!editingEmployee) {
      const exists = employees.some(emp => emp.employeeId.trim().toUpperCase() === employeeId.trim().toUpperCase());
      if (exists) {
        setErrorMsg(`Employee Code "${employeeId}" is already registered.`);
        return;
      }
    }

    // Validate reporting chain to prevent self-reporting and circular dependency
    if (reportingTo && reportingTo === employeeId) {
      setErrorMsg('An employee cannot report to themselves.');
      return;
    }

    // Circular reference validation helper
    if (editingEmployee && reportingTo) {
      let nextReportId = reportingTo;
      const visited = new Set<string>();
      visited.add(editingEmployee.employeeId);
      while (nextReportId) {
        if (visited.has(nextReportId)) {
          setErrorMsg('Circular reporting detected! This reports chain loops back to this employee.');
          return;
        }
        visited.add(nextReportId);
        const parent = employees.find(e => e.employeeId === nextReportId);
        nextReportId = parent ? parent.reportingTo : '';
      }
    }

    // Rank rules validation (Reporting line upward must ideally be a higher or equal rank)
    if (reportingTo) {
      const parent = employees.find(e => e.employeeId === reportingTo);
      if (parent) {
        const parentRank = DESIGNATION_RANK[parent.designation];
        const selfRank = DESIGNATION_RANK[designation];
        if (parentRank < selfRank) {
          if (!window.confirm(`Warning: Selected manager "${parent.name}" (${parent.designation}) has a lower rank than this employee's rank (${designation}). Proceed anyway?`)) {
            return;
          }
        }
      }
    }

    const payload: Employee = {
      ...(editingEmployee && { id: editingEmployee.id }),
      employeeId: employeeId.trim(),
      name: name.trim(),
      designation,
      reportingTo: reportingTo || '',
      branch,
      status,
      phone: phone.trim(),
      email: email.trim(),
    };

    try {
      if (editingEmployee) {
        await onUpdateEmployee(payload);
      } else {
        await onAddEmployee(payload);
      }
      handleResetForm();
    } catch (err: any) {
      setErrorMsg(err.message || 'Operation failed. Ensure database connections.');
    }
  };

  const handleDeleteClick = async (emp: Employee) => {
    if (!emp.id) return;
    const hasSubordinates = employees.some(e => e.reportingTo === emp.employeeId);
    if (hasSubordinates) {
      alert(`Cannot delete "${emp.name}". Other employees currently report to them. Re-assign subordinates first.`);
      return;
    }

    const hasSales = investments.some(i => i.agentId === emp.employeeId);
    if (hasSales) {
      const confirm = window.confirm(`Employee "${emp.name}" is linked to existing investments. Deleting them might affect commission history analytics. Set status to "Inactive" instead? Yes to delete anyway, No to cancel.`);
      if (!confirm) return;
    } else {
      const confirm = window.confirm(`Are you absolutely sure you want to delete employee "${emp.name}" from Ceylon Green Life files?`);
      if (!confirm) return;
    }

    await onDeleteEmployee(emp.id);
    if (selectedEmployeeId === emp.employeeId) {
      setSelectedEmployeeId(null);
    }
  };

  // Upward trace logic - find commanders in chain
  const reportingChain = useMemo(() => {
    if (!selectedEmployeeId) return [];
    
    const chain: { employee: Employee; contributionRate: number }[] = [];
    let current = employees.find(e => e.employeeId === selectedEmployeeId);
    
    // Default standard rates for visual tracing
    const defaultRates: Record<Designation, number> = {
      'Sales Agent': 10,
      'Sales Consultant': 3,
      'Sales Executive': 2,
      'Branch Manager': 1.5,
      'Regional Manager': 1,
      'Zonal Manager': 0.75,
      'Assistant General Manager': 0.5,
      'General Manager': 0.25,
    };

    while (current) {
      chain.push({
        employee: current,
        contributionRate: defaultRates[current.designation] || 1,
      });
      if (current.reportingTo) {
        current = employees.find(e => e.employeeId === current!.reportingTo);
      } else {
        current = undefined;
      }
    }
    return chain;
  }, [selectedEmployeeId, employees]);

  // Aggregate sub employees reporting recursively
  const getSubordinatesCount = (empId: string): number => {
    const direct = employees.filter(e => e.reportingTo === empId);
    let count = direct.length;
    direct.forEach(sub => {
      count += getSubordinatesCount(sub.employeeId);
    });
    return count;
  };

  // Recursive Component for Interactive Visual Tree Render
  const TreeNode = ({ emp, depth }: { emp: Employee; depth: number; key?: string }) => {
    const subs = employees.filter(e => e.reportingTo === emp.employeeId);
    const [expanded, setExpanded] = useState(depth < 2); // default expand first couple of levels
    const totalSubsCount = getSubordinatesCount(emp.employeeId);

    const isSelected = selectedEmployeeId === emp.employeeId;

    return (
      <div className="pl-4 border-l border-emerald-100/80 my-1">
        <div 
          onClick={() => setSelectedEmployeeId(emp.employeeId)}
          className={`flex items-center justify-between p-2 rounded-lg cursor-pointer transition-all ${
            isSelected 
              ? 'bg-emerald-50 text-emerald-950 border-r-4 border-emerald-600 shadow-sm' 
              : 'hover:bg-slate-50 text-slate-800'
          }`}
        >
          <div className="flex items-center gap-2">
            {subs.length > 0 ? (
              <button 
                onClick={(e) => {
                  e.stopPropagation();
                  setExpanded(!expanded);
                }}
                className="p-1 hover:bg-slate-200/50 rounded"
              >
                {expanded ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
              </button>
            ) : (
              <div className="w-6" />
            )}
            
            <div>
              <div className="flex items-center gap-1.5 flex-wrap">
                <span className="font-semibold text-xs py-0.5">{emp.name}</span>
                <span className="text-[10px] bg-slate-100 text-slate-600 px-1 py-0.2 rounded font-mono font-medium">
                  {emp.employeeId}
                </span>
                {emp.status === 'Inactive' && (
                  <span className="text-[9px] bg-rose-50 text-rose-600 px-1 rounded">
                    Inactive
                  </span>
                )}
              </div>
              <div className="text-[11px] text-slate-500 font-medium">
                {emp.designation} • {emp.branch}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {totalSubsCount > 0 && (
              <span className="text-[10px] bg-emerald-50 text-emerald-800 font-semibold px-2 py-0.5 rounded-full">
                {totalSubsCount} reports
              </span>
            )}
            <button 
              id={`edit-tree-${emp.employeeId}`}
              onClick={(e) => {
                e.stopPropagation();
                handleEditClick(emp);
              }}
              className="p-1 text-slate-400 hover:text-emerald-700 hover:bg-emerald-50 rounded transition-colors"
              title="Edit Profile"
            >
              <Edit2 size={13} />
            </button>
          </div>
        </div>

        {subs.length > 0 && expanded && (
          <div className="mt-1 space-y-1">
            {subs.map(sub => (
              <TreeNode key={sub.employeeId} emp={sub} depth={depth + 1} />
            ))}
          </div>
        )}
      </div>
    );
  };

  // Find Root Employees (those whose managers don't exist in system or reportingTo as "")
  const rootEmployees = useMemo(() => {
    return employees.filter(emp => {
      if (!emp.reportingTo || emp.reportingTo === '') return true;
      // If managers don't exist anymore in the DB, treat as root
      return !employees.some(e => e.employeeId === emp.reportingTo);
    });
  }, [employees]);

  // General Filtered Employees for grid directory lists
  const filteredEmployeesList = useMemo(() => {
    return employees.filter(emp => {
      const matchSearch = 
        emp.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        emp.employeeId.toLowerCase().includes(searchTerm.toLowerCase()) ||
        emp.branch.toLowerCase().includes(searchTerm.toLowerCase());
      const matchDesignation = selectedDesignation === 'All' || emp.designation === selectedDesignation;
      return matchSearch && matchDesignation;
    });
  }, [employees, searchTerm, selectedDesignation]);

  // Aggregate stats per selected agent
  const agentInvestmentTotal = useMemo(() => {
    if (!selectedEmployeeId) return 0;
    const directSales = investments
      .filter(i => i.agentId === selectedEmployeeId && i.status === 'Active')
      .reduce((sum, i) => sum + i.investmentAmount, 0);
    return directSales;
  }, [selectedEmployeeId, investments]);

  return (
    <div className="space-y-6">
      
      {/* Upper bar controls */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4 bg-white p-4 rounded-xl border border-slate-100 shadow-sm">
        <div className="space-y-1">
          <h2 className="text-xl font-bold font-sans text-slate-900 flex items-center gap-2">
            <Network className="text-emerald-700" size={24} />
            Ecosystem Tree & Officers
          </h2>
          <p className="text-xs text-slate-500 font-sans">
            Oversee corporate operational tiers, structure direct links, and prevent circular relationships.
          </p>
        </div>
        <button
          id="btn-add-employee"
          onClick={triggerAddForm}
          className="flex items-center justify-center gap-1.5 px-4 py-2 bg-emerald-700 hover:bg-emerald-800 transition-colors text-white text-xs font-semibold rounded-lg shadow-sm"
        >
          <Plus size={16} />
          Register Team Member
        </button>
      </div>

      {/* Main split grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* Tree Navigator Block */}
        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-50 pb-3">
            <h3 className="font-bold text-slate-900 text-sm tracking-wide">
              Forest Green Corporate Tree Overview
            </h3>
            <span className="text-[10px] text-slate-400 font-mono font-medium">Click employees to map upwards</span>
          </div>

          <div className="border border-slate-50 rounded-xl p-4 bg-slate-50/40 max-h-[500px] overflow-y-auto space-y-4 font-sans">
            {rootEmployees.map(root => (
              <div key={root.employeeId} className="border-b border-dashed border-slate-100 pb-4 last:border-0 last:pb-0">
                <span className="text-[10px] font-bold text-emerald-800 bg-emerald-100/60 px-2 py-0.5 rounded-full uppercase tracking-wider">
                  Top Commander
                </span>
                <div className="mt-2 text-xs">
                  <TreeNode emp={root} depth={0} />
                </div>
              </div>
            ))}

            {employees.length === 0 && (
              <div className="text-center py-12 text-slate-400 italic">No Employee hierarchy files loaded. Please populate initial data.</div>
            )}
          </div>

          {/* Table Search directory lists */}
          <div className="border-t border-slate-100 pt-5 space-y-4">
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-2.5 text-slate-400" size={16} />
                <input
                  type="text"
                  placeholder="Query with ID, name or branch..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-9 pr-4 py-2 w-full text-xs border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-600/50"
                />
              </div>

              <select
                value={selectedDesignation}
                onChange={(e) => setSelectedDesignation(e.target.value)}
                className="px-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-600/50 bg-white"
              >
                <option value="All">All Designations</option>
                {DESIGNATIONS.map(d => (
                  <option key={d} value={d}>{d}</option>
                ))}
              </select>
            </div>

            <div className="overflow-x-auto border border-slate-100 rounded-lg">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-100 text-slate-500 font-semibold font-mono">
                    <th className="p-3">ID</th>
                    <th className="p-3">Full Name</th>
                    <th className="p-3">Designation Rank</th>
                    <th className="p-3">Manager Code</th>
                    <th className="p-3">Branch Location</th>
                    <th className="p-3">Status</th>
                    <th className="p-3 text-center">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredEmployeesList.map(emp => (
                    <tr 
                      key={emp.employeeId} 
                      onClick={() => setSelectedEmployeeId(emp.employeeId)}
                      className="hover:bg-slate-50/50 cursor-pointer transition-colors"
                    >
                      <td className="p-3 font-semibold font-mono text-slate-900">{emp.employeeId}</td>
                      <td className="p-3">
                        <div className="font-semibold text-slate-900">{emp.name}</div>
                        <div className="text-[10px] text-slate-400">{emp.email || 'No email'}</div>
                      </td>
                      <td className="p-3 font-medium text-emerald-800">{emp.designation}</td>
                      <td className="p-3 font-mono text-slate-600">{emp.reportingTo || 'None (CEO Rank)'}</td>
                      <td className="p-3">{emp.branch}</td>
                      <td className="p-3">
                        <span className={`inline-block px-2 py-0.5 rounded text-[10px] font-semibold ${
                          emp.status === 'Active' ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-500'
                        }`}>
                          {emp.status}
                        </span>
                      </td>
                      <td className="p-3 text-center flex justify-center gap-1">
                        <button 
                          id={`edit-list-${emp.employeeId}`}
                          onClick={(e) => {
                            e.stopPropagation();
                            handleEditClick(emp);
                          }}
                          className="p-1 px-2 text-slate-500 hover:text-emerald-700 hover:bg-emerald-50 rounded"
                          title="Edit Employee"
                        >
                          <Edit2 size={13} />
                        </button>
                        <button 
                          id={`delete-list-${emp.employeeId}`}
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDeleteClick(emp);
                          }}
                          className="p-1 px-2 text-slate-500 hover:text-rose-700 hover:bg-rose-50 rounded"
                          title="Delete Employee"
                        >
                          <Trash2 size={13} />
                        </button>
                      </td>
                    </tr>
                  ))}

                  {filteredEmployeesList.length === 0 && (
                    <tr>
                      <td colSpan={7} className="p-8 text-center text-slate-400 italic">No matching Ceylon Green Life officers found.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Action Panel Column */}
        <div className="space-y-6">
          
          {/* Section: Selected Employee reporting chain analysis */}
          {selectedEmployeeId ? (
            <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm space-y-4">
              <div className="pb-3 border-b border-slate-50 flex items-center justify-between">
                <h3 className="font-bold text-slate-900 text-sm">Commission Hierarchy Tracing</h3>
                <button 
                  onClick={() => setSelectedEmployeeId(null)}
                  className="p-1 hover:bg-slate-100 rounded text-slate-400 hover:text-slate-600"
                >
                  <X size={14} />
                </button>
              </div>

              {reportingChain.length > 0 ? (
                <div className="space-y-4">
                  {/* Summary card */}
                  <div className="p-3 bg-emerald-50/50 rounded-xl border border-emerald-100 text-xs">
                    <p className="text-slate-600 font-sans">
                      Target Sales Representative: <strong className="text-emerald-800">{reportingChain[0].employee.name}</strong>
                    </p>
                    <p className="text-slate-500 mt-1">
                      Direct volume active: <strong>Rs. {agentInvestmentTotal.toLocaleString()}</strong>
                    </p>
                  </div>

                  <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest font-mono">
                    Upward Line (Rollup payout chain)
                  </h4>

                  <div className="relative pl-6 space-y-4 before:absolute before:left-2.5 before:top-2 before:bottom-2 before:w-0.5 before:bg-emerald-100">
                    {reportingChain.map((item, index) => (
                      <div key={item.employee.employeeId} className="relative text-xs">
                        {/* Circle Bullet icon */}
                        <div className={`absolute -left-5 top-0.5 w-4 h-4 rounded-full flex items-center justify-center font-bold text-[8px] z-10 ${
                          index === 0 ? 'bg-emerald-600 text-white' : 'bg-slate-100 text-slate-500'
                        }`}>
                          {index + 1}
                        </div>
                        
                        <div>
                          <div className="font-bold text-slate-900">{item.employee.name}</div>
                          <div className="text-[10px] text-slate-500 font-medium leading-none mt-0.5">
                            {item.employee.designation} • ({item.employee.employeeId})
                          </div>
                          <div className="text-[10px] text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded inline-block mt-1 font-semibold font-mono">
                            Default Allocation Rate: {item.contributionRate}%
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <p className="text-xs text-slate-400 italic">Failed to calculate chain.</p>
              )}
            </div>
          ) : (
            <div className="bg-slate-50 p-6 rounded-2xl border border-dashed border-slate-200 text-center text-slate-400 text-xs space-y-2">
              <Network size={28} className="mx-auto text-slate-300" />
              <p>Select an officer from the Ceylon roster to analyze their reporting commander lines and default commission slices.</p>
            </div>
          )}

          {/* Form Modal (represented side column overlay for better clean flow) */}
          {showAddForm && (
            <div className="bg-white p-5 rounded-2xl border border-emerald-600/30 shadow-md space-y-4 relative">
              <div className="flex items-center justify-between pb-3 border-b border-slate-50">
                <h3 className="font-bold text-slate-900 text-xs flex items-center gap-1.5 uppercase font-mono">
                  {editingEmployee ? '🛠️ Modify Employee Record' : '📝 New Employee File'}
                </h3>
                <button 
                  onClick={handleResetForm}
                  className="p-1 hover:bg-slate-100 rounded text-slate-400 hover:text-slate-600"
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
                
                {/* Employee ID (locked on edit) */}
                <div>
                  <label className="block text-slate-600 font-semibold mb-1 font-mono">Employee Code *</label>
                  <input
                    type="text"
                    required
                    value={employeeId}
                    onChange={(e) => setEmployeeId(e.target.value.toUpperCase())}
                    disabled={!!editingEmployee}
                    placeholder="EMP001"
                    className="w-full p-2 border border-slate-200 rounded-lg text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-600/50 bg-slate-50 disabled:opacity-75 disabled:cursor-not-allowed font-mono font-bold"
                  />
                </div>

                {/* Name */}
                <div>
                  <label className="block text-slate-600 font-semibold mb-1">Full Name *</label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Amila Wijesinghe"
                    className="w-full p-2 border border-slate-200 rounded-lg text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-600/50"
                  />
                </div>

                {/* Designation selection */}
                <div>
                  <label className="block text-slate-600 font-semibold mb-1">Designation level *</label>
                  <select
                    value={designation}
                    onChange={(e) => setDesignation(e.target.value as Designation)}
                    className="w-full p-2 border border-slate-200 rounded-lg text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-600/50 bg-white"
                  >
                    {DESIGNATIONS.map(d => (
                      <option key={d} value={d}>
                        {d} (Rank {DESIGNATION_RANK[d]})
                      </option>
                    ))}
                  </select>
                </div>

                {/* Reporting To */}
                <div>
                  <label className="block text-slate-600 font-semibold mb-1">Reports To / Manager *</label>
                  <select
                    value={reportingTo}
                    onChange={(e) => setReportingTo(e.target.value)}
                    className="w-full p-2 border border-slate-200 rounded-lg text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-600/50 bg-white font-mono"
                  >
                    <option value="">None (Top rank executive/Owner)</option>
                    {employees
                      // filter self
                      .filter(emp => !editingEmployee || emp.employeeId !== editingEmployee.employeeId)
                      .map(emp => (
                        <option key={emp.employeeId} value={emp.employeeId}>
                          {emp.employeeId} - {emp.name} ({emp.designation})
                        </option>
                      ))}
                  </select>
                  <p className="text-[10px] text-slate-400 mt-1 italic">Selecting a higher rank officer as manager helps trace commission streams correctly.</p>
                </div>

                {/* Branch Location */}
                <div>
                  <label className="block text-slate-600 font-semibold mb-1">Branch Location</label>
                  <input
                    type="text"
                    value={branch}
                    onChange={(e) => setBranch(e.target.value)}
                    placeholder="Colombo Branch"
                    className="w-full p-2 border border-slate-200 rounded-lg text-slate-800"
                  />
                </div>

                {/* Phone & Email */}
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-slate-600 font-semibold mb-1 font-mono">Phone</label>
                    <input
                      type="text"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="077xxxxxxx"
                      className="w-full p-2 border border-slate-200 rounded-lg text-slate-800"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-600 font-semibold mb-1 font-mono">Email</label>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="amila@gmail.com"
                      className="w-full p-2 border border-slate-200 rounded-lg text-slate-800"
                    />
                  </div>
                </div>

                {/* Status */}
                <div>
                  <label className="block text-slate-600 font-semibold mb-1">Operational Status</label>
                  <div className="flex gap-4">
                    <label className="flex items-center gap-1.5 cursor-pointer font-medium text-slate-700">
                      <input
                        type="radio"
                        name="status"
                        checked={status === 'Active'}
                        onChange={() => setStatus('Active')}
                        className="text-emerald-700 focus:ring-emerald-600"
                      />
                      Active Duty
                    </label>
                    <label className="flex items-center gap-1.5 cursor-pointer font-medium text-slate-700">
                      <input
                        type="radio"
                        name="status"
                        checked={status === 'Inactive'}
                        onChange={() => setStatus('Inactive')}
                        className="text-emerald-700 focus:ring-emerald-600"
                      />
                      Inactive / Suspended
                    </label>
                  </div>
                </div>

                {/* Buttons controls */}
                <div className="flex gap-2 pt-2">
                  <button
                    type="submit"
                    className="flex-1 p-2 bg-emerald-700 hover:bg-emerald-800 transition-colors text-white font-semibold rounded-lg text-xs"
                  >
                    {editingEmployee ? 'Apply Modifications' : 'Register File'}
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

        </div>

      </div>

    </div>
  );
}
