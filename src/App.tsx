import React, { useState, useEffect } from 'react';
import { db, seedInitialData } from './db';
import type { Employee, Investor, Investment, Commission } from './types';
import Dashboard from './components/Dashboard';
import HierarchyExplorer from './components/HierarchyExplorer';
import InvestorsList from './components/InvestorsList';
import InvestmentsLedger from './components/InvestmentsLedger';
import CommissionsHub from './components/CommissionsHub';
import BackupCenter from './components/BackupCenter';
import DocumentPrintViewer from './components/DocumentPrintViewer';
import QuotationPlanner from './components/QuotationPlanner';
import CompanyLogo from './components/CompanyLogo';

import { 
  TreeDeciduous, 
  Layers, 
  Users, 
  TrendingUp, 
  DollarSign, 
  Database,
  Menu,
  X,
  Briefcase,
  Layers3,
  Landmark,
  Calculator,
  Sun,
  Moon
} from 'lucide-react';

export default function App() {
  const [activeTab, setActiveTab] = useState<string>('dashboard');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState<boolean>(false);
  
  // Theme state supporting light and dark modes (defaulting to dark)
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    return (localStorage.getItem('theme') as 'light' | 'dark') || 'dark';
  });

  useEffect(() => {
    localStorage.setItem('theme', theme);
    const root = window.document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
      root.classList.remove('light');
    } else {
      root.classList.add('light');
      root.classList.remove('dark');
    }
  }, [theme]);

  // Core records state
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [investors, setInvestors] = useState<Investor[]>([]);
  const [investments, setInvestments] = useState<Investment[]>([]);
  const [commissions, setCommissions] = useState<Commission[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  // Document Print coordinates State
  const [isPrintOpen, setIsPrintOpen] = useState<boolean>(false);
  const [printType, setPrintType] = useState<'deed' | 'receipt' | 'quotation' | null>(null);
  const [printPayload, setPrintPayload] = useState<any | null>(null);

  // Core Data loader
  const loadAllData = async () => {
    try {
      const emps = await db.employees.toArray();
      const invs = await db.investors.toArray();
      const inmts = await db.investments.toArray();
      const comms = await db.commissions.toArray();

      setEmployees(emps);
      setInvestors(invs);
      setInvestments(inmts);
      setCommissions(comms);
    } catch (e) {
      console.error('Dexie read error:', e);
    } finally {
      setIsLoading(false);
    }
  };

  // Sync DB on mount
  useEffect(() => {
    const runInitialization = async () => {
      await seedInitialData();
      await loadAllData();
    };
    runInitialization();
  }, []);

  // Syncing handlers
  const handleAddEmployee = async (emp: Employee) => {
    await db.employees.add(emp);
    await loadAllData();
  };

  const handleUpdateEmployee = async (emp: Employee) => {
    await db.employees.put(emp);
    await loadAllData();
  };

  const handleDeleteEmployee = async (id: number) => {
    await db.employees.delete(id);
    await loadAllData();
  };

  const handleAddInvestor = async (inv: Investor) => {
    await db.investors.add(inv);
    await loadAllData();
  };

  const handleUpdateInvestor = async (inv: Investor) => {
    await db.investors.put(inv);
    await loadAllData();
  };

  const handleDeleteInvestor = async (id: number) => {
    await db.investors.delete(id);
    await loadAllData();
  };

  // Handle Investments addition + cascading commission inserts
  const handleAddInvestmentWithCommissions = async (investment: Investment, newComms: Commission[]) => {
    await db.transaction('rw', [db.investments, db.commissions], async () => {
      await db.investments.add(investment);
      if (newComms.length > 0) {
        await db.commissions.bulkAdd(newComms);
      }
    });
    await loadAllData();
  };

  const handleUpdateInvestmentWithCommissions = async (investment: Investment, newComms: Commission[]) => {
    await db.transaction('rw', [db.investments, db.commissions], async () => {
      await db.investments.put(investment);
      // Remove old trace commissions of this investment and insert revised set
      await db.commissions.where('investmentId').equals(investment.investmentId).delete();
      if (newComms.length > 0) {
        await db.commissions.bulkAdd(newComms);
      }
    });
    await loadAllData();
  };

  const handleDeleteInvestment = async (id: number) => {
    const inv = investments.find(i => i.id === id);
    if (inv) {
      await db.transaction('rw', [db.investments, db.commissions], async () => {
        await db.investments.delete(id);
        await db.commissions.where('investmentId').equals(inv.investmentId).delete();
      });
      await loadAllData();
    }
  };

  const handleMarkAsPaid = async (id: number) => {
    await db.commissions.update(id, { 
      status: 'Paid', 
      payoutDate: new Date().toISOString().substring(0, 10) 
    });
    await loadAllData();
  };

  const handleMarkAllAsPaid = async (ids: number[]) => {
    await db.transaction('rw', db.commissions, async () => {
      const today = new Date().toISOString().substring(0, 10);
      for (const id of ids) {
        await db.commissions.update(id, { status: 'Paid', payoutDate: today });
      }
    });
    await loadAllData();
  };

  // Restoration snaps
  const handleRestoreDatabase = async (data: {
    employees: Employee[];
    investors: Investor[];
    investments: Investment[];
    commissions: Commission[];
  }) => {
    await db.transaction('rw', [db.employees, db.investors, db.investments, db.commissions], async () => {
      await db.employees.clear();
      await db.investors.clear();
      await db.investments.clear();
      await db.commissions.clear();

      await db.employees.bulkAdd(data.employees);
      await db.investors.bulkAdd(data.investors);
      await db.investments.bulkAdd(data.investments);
      await db.commissions.bulkAdd(data.commissions);
    });
    await loadAllData();
  };

  const handleResetToDefaults = async () => {
    await db.transaction('rw', [db.employees, db.investors, db.investments, db.commissions], async () => {
      await db.employees.clear();
      await db.investors.clear();
      await db.investments.clear();
      await db.commissions.clear();
    });
    await seedInitialData();
    await loadAllData();
  };

  const handleClearAll = async () => {
    await db.transaction('rw', [db.employees, db.investors, db.investments, db.commissions], async () => {
      await db.employees.clear();
      await db.investors.clear();
      await db.investments.clear();
      await db.commissions.clear();
    });
    await loadAllData();
  };

  // Launch modal print engine
  const handleTriggerPrint = (type: 'deed' | 'receipt' | 'quotation', payload: any) => {
    setPrintType(type);
    setPrintPayload(payload);
    setIsPrintOpen(true);
  };

  const closePrintModal = () => {
    setIsPrintOpen(false);
    setPrintType(null);
    setPrintPayload(null);
  };

  // Active view router
  const renderCurrentView = () => {
    switch (activeTab) {
      case 'dashboard':
        return (
          <Dashboard
            employees={employees}
            investors={investors}
            investments={investments}
            commissions={commissions}
            onNavigate={(tab) => setActiveTab(tab)}
          />
        );
      case 'hierarchy':
        return (
          <HierarchyExplorer
            employees={employees}
            investments={investments}
            onAddEmployee={handleAddEmployee}
            onUpdateEmployee={handleUpdateEmployee}
            onDeleteEmployee={handleDeleteEmployee}
          />
        );
      case 'investors':
        return (
          <InvestorsList
            investors={investors}
            investments={investments}
            onAddInvestor={handleAddInvestor}
            onUpdateInvestor={handleUpdateInvestor}
            onDeleteInvestor={handleDeleteInvestor}
          />
        );
      case 'investments':
        return (
          <InvestmentsLedger
            investments={investments}
            investors={investors}
            employees={employees}
            commissions={commissions}
            onAddInvestmentWithCommissions={handleAddInvestmentWithCommissions}
            onUpdateInvestmentWithCommissions={handleUpdateInvestmentWithCommissions}
            onDeleteInvestment={handleDeleteInvestment}
            onPrintDocument={handleTriggerPrint}
          />
        );
      case 'commissions':
        return (
          <CommissionsHub
            commissions={commissions}
            employees={employees}
            investments={investments}
            onMarkAsPaid={handleMarkAsPaid}
            onMarkAllAsPaid={handleMarkAllAsPaid}
          />
        );
      case 'backup':
        return (
          <BackupCenter
            employees={employees}
            investors={investors}
            investments={investments}
            commissions={commissions}
            onRestoreDatabase={handleRestoreDatabase}
            onResetToDefaults={handleResetToDefaults}
            onClearAll={handleClearAll}
          />
        );
      case 'quotation':
        return (
          <QuotationPlanner onPrintQuotation={(payload) => handleTriggerPrint('quotation', payload)} />
        );
      default:
        return <div className="text-center py-12 text-slate-400">Section not found.</div>;
    }
  };

  // Loading Screen fallback
  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-[#09090b] text-zinc-100">
        <CompanyLogo size="lg" isDarkBackground={true} className="mb-4 animate-pulse" />
        <p className="text-xs text-zinc-500 font-mono mt-1">Acquiring Local IndexedDB files...</p>
      </div>
    );
  }

  const navigationTabs = [
    { id: 'dashboard', name: 'Ecosystem Dashboard', icon: Layers },
    { id: 'hierarchy', name: 'Officers Hierarchy', icon: Briefcase },
    { id: 'investors', name: 'Stakeholders Index', icon: Users },
    { id: 'investments', name: 'Plots Allocations', icon: TrendingUp },
    { id: 'commissions', name: 'Override Commissions', icon: DollarSign },
    { id: 'quotation', name: 'Yield Quotations', icon: Calculator },
    { id: 'backup', name: 'Database & Backups', icon: Database },
  ];

  return (
    <div className={`min-h-screen flex flex-col md:flex-row ${theme === 'dark' ? 'bg-[#09090b] text-zinc-100 dark' : 'bg-slate-50 text-slate-800 light'} antialiased font-sans transition-colors duration-250`}>
      
      {/* Sidebar - Desktop Layout (Hides during print) */}
      <aside className={`hidden md:flex flex-col w-64 ${theme === 'dark' ? 'bg-zinc-950 text-zinc-100 border-zinc-900' : 'bg-white text-slate-800 border-slate-200'} border-r shrink-0 print:hidden shadow-lg`}>
        {/* Brand Banner */}
        <div id="sidebar-brand" className={`p-6 border-b ${theme === 'dark' ? 'border-zinc-900 bg-zinc-950' : 'border-slate-100 bg-white'} flex items-center justify-center`}>
          <CompanyLogo size="sm" isDarkBackground={theme === 'dark'} />
        </div>

        {/* Sidebar Navigation Entries */}
        <nav className={`flex-1 p-4 space-y-1 ${theme === 'dark' ? 'bg-zinc-950' : 'bg-white'}`}>
          {navigationTabs.map(tab => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                id={`nav-${tab.id}`}
                onClick={() => setActiveTab(tab.id)}
                className={`w-full flex items-center gap-3 px-3 py-2 text-xs font-semibold rounded-xl transition-all border ${
                  isActive
                    ? theme === 'dark'
                      ? 'bg-zinc-900 text-white border-zinc-800 shadow-md font-bold'
                      : 'bg-emerald-50 text-emerald-800 border-emerald-100 shadow-sm font-bold'
                    : theme === 'dark'
                      ? 'bg-transparent border-transparent hover:bg-zinc-900/50 text-zinc-400 hover:text-zinc-200'
                      : 'bg-transparent border-transparent hover:bg-slate-50 text-slate-500 hover:text-slate-800'
                }`}
              >
                <Icon
                  size={16}
                  className={
                    isActive
                      ? 'text-emerald-500'
                      : theme === 'dark'
                      ? 'text-zinc-500'
                      : 'text-slate-400'
                  }
                />
                {tab.name}
              </button>
            );
          })}
        </nav>

        {/* Appearance Control Toggler */}
        <div className={`p-4 border-t ${theme === 'dark' ? 'border-zinc-900 bg-zinc-950' : 'border-slate-100 bg-slate-50/50'} flex items-center justify-between`}>
          <span className={`text-[9px] font-bold tracking-widest uppercase ${theme === 'dark' ? 'text-zinc-500' : 'text-slate-400'}`}>Appearance</span>
          <button
            onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
            className={`p-1.5 px-2.5 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 border ${
              theme === 'dark'
                ? 'bg-zinc-900 border-zinc-850 hover:border-zinc-800 text-zinc-300 hover:text-white'
                : 'bg-white border-slate-200 hover:border-slate-300 text-slate-600 hover:text-slate-800 shadow-sm'
            }`}
            title="Toggle Light / Dark mode themes"
          >
            {theme === 'dark' ? (
              <>
                <Sun size={12} className="text-amber-400" />
                <span>Light</span>
              </>
            ) : (
              <>
                <Moon size={12} className="text-[#0da12c]" />
                <span>Dark</span>
              </>
            )}
          </button>
        </div>

        {/* Footer info lock */}
        <div className={`p-4 border-t ${theme === 'dark' ? 'border-zinc-900 bg-zinc-950 text-zinc-500' : 'border-slate-100 bg-slate-50 text-slate-450'} text-[10px] font-mono flex flex-col justify-start space-y-1`}>
          <div className="flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse block"></span>
            Local Vault: Secure
          </div>
          <div className={`${theme === 'dark' ? 'text-zinc-600' : 'text-slate-400'} pl-3`}>Port 3000 Ingress</div>
        </div>
      </aside>

      {/* Mobile Sticky Navbar Header (Hides during print) */}
      <header className={`md:hidden ${theme === 'dark' ? 'bg-zinc-950 text-zinc-100 border-zinc-900' : 'bg-white text-slate-800 border-slate-200'} p-4 flex justify-between items-center print:hidden border-b`}>
        <CompanyLogo size="sm" isDarkBackground={theme === 'dark'} />
        <div className="flex items-center gap-2">
          <button
            onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
            className={`p-2 rounded-lg transition-all border ${
              theme === 'dark'
                ? 'bg-zinc-900 border-zinc-800 text-zinc-400 hover:text-zinc-200'
                : 'bg-slate-50 border-slate-200 text-slate-500 hover:text-slate-800'
            }`}
            title="Switch Theme Appearance"
          >
            {theme === 'dark' ? <Sun size={15} className="text-amber-400" /> : <Moon size={15} className="text-[#0da12c]" />}
          </button>
          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className={`p-1.5 rounded-lg border ${
              theme === 'dark'
                ? 'hover:bg-zinc-900 border-transparent text-zinc-400 hover:text-zinc-100'
                : 'hover:bg-slate-50 border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            {isMobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </header>

      {/* Floating Mobile Drawer navigation details */}
      {isMobileMenuOpen && (
        <div className="md:hidden fixed inset-0 z-40 bg-black/60 backdrop-blur-sm print:hidden">
          <div className={`w-64 ${theme === 'dark' ? 'bg-zinc-950 text-zinc-100 border-zinc-900' : 'bg-white text-slate-850 border-slate-200'} h-full flex flex-col p-4 space-y-2 border-r z-50`}>
            <div className={`flex justify-between items-center pb-4 border-b ${theme === 'dark' ? 'border-zinc-900' : 'border-slate-100'}`}>
              <span className={`font-bold text-xs uppercase font-mono tracking-wider ${theme === 'dark' ? 'text-white' : 'text-slate-850'}`}>Navigation</span>
              <button 
                onClick={() => setIsMobileMenuOpen(false)} 
                className={`p-1 rounded ${theme === 'dark' ? 'hover:bg-zinc-900 text-zinc-400 hover:text-white' : 'hover:bg-slate-50 text-slate-500 hover:text-slate-855'}`}
              >
                <X size={16} />
              </button>
            </div>

            <nav className="flex-1 space-y-1.5 pt-4">
              {navigationTabs.map(item => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => {
                      setActiveTab(item.id);
                      setIsMobileMenuOpen(false);
                    }}
                    className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-semibold text-left border ${
                      isActive 
                        ? theme === 'dark'
                          ? 'bg-zinc-900 border-zinc-800 text-white' 
                          : 'bg-emerald-50 border-emerald-100 text-emerald-800 font-bold'
                        : theme === 'dark'
                          ? 'bg-transparent border-transparent text-zinc-400 hover:bg-zinc-900/60'
                          : 'bg-transparent border-transparent text-slate-500 hover:bg-slate-50'
                    }`}
                  >
                    <Icon size={15} className={isActive ? 'text-emerald-500' : theme === 'dark' ? 'text-zinc-500' : 'text-slate-400'} />
                    {item.name}
                  </button>
                );
              })}
            </nav>
          </div>
        </div>
      )}

      {/* Main dashboard body content container (Assigned ID #app-main) */}
      <main id="app-root-container" className="flex-1 p-4 md:p-8 overflow-y-auto max-w-7xl mx-auto w-full print:p-0 print:max-w-full">
        {renderCurrentView()}
      </main>

      {/* Physical Document Print Overlay Modal */}
      <DocumentPrintViewer
        isOpen={isPrintOpen}
        type={printType}
        payload={printPayload}
        onClose={closePrintModal}
      />

    </div>
  );
}
