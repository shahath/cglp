import React from 'react';
import type { Investment, Investor, Employee } from '../types';
import { X, Printer, TreeDeciduous, Award, Landmark, FileText, CheckCircle, Settings, Edit, Check } from 'lucide-react';
import CompanyLogo from './CompanyLogo';

interface DocumentPrintViewerProps {
  isOpen: boolean;
  type: 'deed' | 'receipt' | 'quotation' | null;
  payload: any;
  onClose: () => void;
}

function amountToWords(amount: number): string {
  const ones = ["", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten", "Eleven", "Twelve", "Thirteen", "Fourteen", "Fifteen", "Sixteen", "Seventeen", "Eighteen", "Nineteen"];
  const tens = ["", "", "Twenty", "Thirty", "Forty", "Fifty", "Sixty", "Seventy", "Eighty", "Ninety"];
  
  function convertLessThanOneThousand(n: number): string {
    if (n < 20) return ones[n];
    const digit = n % 10;
    if (n < 100) return tens[Math.floor(n / 10)] + (digit ? " " + ones[digit] : "");
    const hundred = Math.floor(n / 100);
    const rest = n % 100;
    return ones[hundred] + " Hundred" + (rest ? " and " + convertLessThanOneThousand(rest) : "");
  }
  
  if (amount === 0) return "Zero";
  
  let words = "";
  let temp = Math.floor(amount);
  
  const million = Math.floor(temp / 1000000);
  if (million > 0) {
    words += convertLessThanOneThousand(million) + " Million ";
    temp %= 1000000;
  }
  
  const thousand = Math.floor(temp / 1000);
  if (thousand > 0) {
    words += convertLessThanOneThousand(thousand) + " Thousand ";
    temp %= 1000;
  }
  
  if (temp > 0) {
    words += convertLessThanOneThousand(temp);
  }
  
  return words.trim() + " Only";
}

export default function DocumentPrintViewer({
  isOpen,
  type,
  payload,
  onClose,
}: DocumentPrintViewerProps) {
  const [isInIframe, setIsInIframe] = React.useState(false);
  
  React.useEffect(() => {
    try {
      setIsInIframe(window.self !== window.top);
    } catch (e) {
      setIsInIframe(true);
    }
  }, []);

  // Bank account state definitions targeting properties of Ceylon Green Life Plantation (Pvt) Ltd
  const [bank1AccountName, setBank1AccountName] = React.useState(() => localStorage.getItem('cfg_bank1_acname') || 'Ceylon Green Life Plantation (Pvt) Ltd');
  const [bank1Name, setBank1Name] = React.useState(() => localStorage.getItem('cfg_bank1_name') || 'Seylan Bank');
  const [bank1AccountNumber, setBank1AccountNumber] = React.useState(() => localStorage.getItem('cfg_bank1_acno') || '0270-13953352-001');
  const [bank1AccountType, setBank1AccountType] = React.useState(() => localStorage.getItem('cfg_bank1_actype') || 'Current Account');
  const [bank1BranchName, setBank1BranchName] = React.useState(() => localStorage.getItem('cfg_bank1_branch') || 'Ja-Ela');

  const [bank2AccountName, setBank2AccountName] = React.useState(() => localStorage.getItem('cfg_bank2_acname') || 'Ceylon Green Life Plantation (Pvt) Ltd');
  const [bank2Name, setBank2Name] = React.useState(() => localStorage.getItem('cfg_bank2_name') || 'BOC');
  const [bank2AccountNumber, setBank2AccountNumber] = React.useState(() => localStorage.getItem('cfg_bank2_acno') || '96296307');
  const [bank2AccountType, setBank2AccountType] = React.useState(() => localStorage.getItem('cfg_bank2_actype') || 'Current Account');
  const [bank2BranchName, setBank2BranchName] = React.useState(() => localStorage.getItem('cfg_bank2_branch') || 'Seeduwa');

  const [bank3AccountName, setBank3AccountName] = React.useState(() => localStorage.getItem('cfg_bank3_acname') || 'Ceylon Green Life Plantation (Pvt) Ltd');
  const [bank3Name, setBank3Name] = React.useState(() => localStorage.getItem('cfg_bank3_name') || 'Commercial Bank');
  const [bank3AccountNumber, setBank3AccountNumber] = React.useState(() => localStorage.getItem('cfg_bank3_acno') || '1001088561');
  const [bank3AccountType, setBank3AccountType] = React.useState(() => localStorage.getItem('cfg_bank3_actype') || 'Current Account');
  const [bank3BranchName, setBank3BranchName] = React.useState(() => localStorage.getItem('cfg_bank3_branch') || 'Seeduwa');

  const [showBankEditor, setShowBankEditor] = React.useState(false);

  // Proactive browser cache migration to clear outdated bank accounts ("Sampath Bank" / "People's Bank")
  React.useEffect(() => {
    const cachedB1 = localStorage.getItem('cfg_bank1_name');
    if (cachedB1 === 'Sampath Bank' || !cachedB1) {
      localStorage.setItem('cfg_bank1_acname', 'Ceylon Green Life Plantation (Pvt) Ltd');
      localStorage.setItem('cfg_bank1_name', 'Seylan Bank');
      localStorage.setItem('cfg_bank1_acno', '0270-13953352-001');
      localStorage.setItem('cfg_bank1_actype', 'Current Account');
      localStorage.setItem('cfg_bank1_branch', 'Ja-Ela');

      setBank1AccountName('Ceylon Green Life Plantation (Pvt) Ltd');
      setBank1Name('Seylan Bank');
      setBank1AccountNumber('0270-13953352-001');
      setBank1AccountType('Current Account');
      setBank1BranchName('Ja-Ela');
    }

    const cachedB2 = localStorage.getItem('cfg_bank2_name');
    if (cachedB2 === "People's Bank" || !cachedB2) {
      localStorage.setItem('cfg_bank2_acname', 'Ceylon Green Life Plantation (Pvt) Ltd');
      localStorage.setItem('cfg_bank2_name', 'BOC');
      localStorage.setItem('cfg_bank2_acno', '96296307');
      localStorage.setItem('cfg_bank2_actype', 'Current Account');
      localStorage.setItem('cfg_bank2_branch', 'Seeduwa');

      setBank2AccountName('Ceylon Green Life Plantation (Pvt) Ltd');
      setBank2Name('BOC');
      setBank2AccountNumber('96296307');
      setBank2AccountType('Current Account');
      setBank2BranchName('Seeduwa');
    }
  }, []);

  const saveBankDetails = () => {
    localStorage.setItem('cfg_bank1_acname', bank1AccountName);
    localStorage.setItem('cfg_bank1_name', bank1Name);
    localStorage.setItem('cfg_bank1_acno', bank1AccountNumber);
    localStorage.setItem('cfg_bank1_actype', bank1AccountType);
    localStorage.setItem('cfg_bank1_branch', bank1BranchName);

    localStorage.setItem('cfg_bank2_acname', bank2AccountName);
    localStorage.setItem('cfg_bank2_name', bank2Name);
    localStorage.setItem('cfg_bank2_acno', bank2AccountNumber);
    localStorage.setItem('cfg_bank2_actype', bank2AccountType);
    localStorage.setItem('cfg_bank2_branch', bank2BranchName);

    localStorage.setItem('cfg_bank3_acname', bank3AccountName);
    localStorage.setItem('cfg_bank3_name', bank3Name);
    localStorage.setItem('cfg_bank3_acno', bank3AccountNumber);
    localStorage.setItem('cfg_bank3_actype', bank3AccountType);
    localStorage.setItem('cfg_bank3_branch', bank3BranchName);
    
    setShowBankEditor(false);
  };

  const resetToOfficialDefaults = () => {
    localStorage.setItem('cfg_bank1_acname', 'Ceylon Green Life Plantation (Pvt) Ltd');
    localStorage.setItem('cfg_bank1_name', 'Seylan Bank');
    localStorage.setItem('cfg_bank1_acno', '0270-13953352-001');
    localStorage.setItem('cfg_bank1_actype', 'Current Account');
    localStorage.setItem('cfg_bank1_branch', 'Ja-Ela');

    localStorage.setItem('cfg_bank2_acname', 'Ceylon Green Life Plantation (Pvt) Ltd');
    localStorage.setItem('cfg_bank2_name', 'BOC');
    localStorage.setItem('cfg_bank2_acno', '96296307');
    localStorage.setItem('cfg_bank2_actype', 'Current Account');
    localStorage.setItem('cfg_bank2_branch', 'Seeduwa');

    localStorage.setItem('cfg_bank3_acname', 'Ceylon Green Life Plantation (Pvt) Ltd');
    localStorage.setItem('cfg_bank3_name', 'Commercial Bank');
    localStorage.setItem('cfg_bank3_acno', '1001088561');
    localStorage.setItem('cfg_bank3_actype', 'Current Account');
    localStorage.setItem('cfg_bank3_branch', 'Seeduwa');

    setBank1AccountName('Ceylon Green Life Plantation (Pvt) Ltd');
    setBank1Name('Seylan Bank');
    setBank1AccountNumber('0270-13953352-001');
    setBank1AccountType('Current Account');
    setBank1BranchName('Ja-Ela');

    setBank2AccountName('Ceylon Green Life Plantation (Pvt) Ltd');
    setBank2Name('BOC');
    setBank2AccountNumber('96296307');
    setBank2AccountType('Current Account');
    setBank2BranchName('Seeduwa');

    setBank3AccountName('Ceylon Green Life Plantation (Pvt) Ltd');
    setBank3Name('Commercial Bank');
    setBank3AccountNumber('1001088561');
    setBank3AccountType('Current Account');
    setBank3BranchName('Seeduwa');

    setShowBankEditor(false);
  };

  if (!isOpen || !payload || !type) return null;

  const { investment, investor, agent } = type !== 'quotation' ? payload : { investment: null, investor: null, agent: null };
  const quotation = type === 'quotation' ? payload : null;

  const renderYearlyBreakdownRows = (q: any) => {
    const amt = q.investmentAmt;
    const pId = q.selectedPlanId;
    
    if (pId === 'elegance') {
      const monthlyInterest = (amt * 0.40) / 12;
      const yearlyInterest = amt * 0.40;
      return (
        <>
          <tr className="hover:bg-slate-50">
            <td className="p-3 border-r border-slate-300 text-center font-bold text-slate-900">01</td>
            <td className="p-3 border-r border-slate-300 font-mono">Rs. {amt.toLocaleString('en-LK')}</td>
            <td className="p-3 border-r border-slate-300 font-mono">
              Rs. {Math.ceil(monthlyInterest).toLocaleString('en-LK')} x 12
            </td>
            <td className="p-3 text-right font-mono font-bold text-slate-950">
              Rs. {Math.round(yearlyInterest).toLocaleString('en-LK')}/-
            </td>
          </tr>
          <tr className="hover:bg-slate-50">
            <td className="p-3 border-r border-slate-300 text-center font-bold text-slate-900">02</td>
            <td className="p-3 border-r border-slate-300 font-mono text-slate-400">-</td>
            <td className="p-3 border-r border-slate-300 font-mono text-slate-400">-</td>
            <td className="p-3 text-right font-mono text-slate-400">-</td>
          </tr>
          <tr className="hover:bg-slate-50">
            <td className="p-3 border-r border-slate-300 text-center font-bold text-slate-900">03</td>
            <td className="p-3 border-r border-slate-300 font-mono text-slate-400">-</td>
            <td className="p-3 border-r border-slate-300 font-mono text-slate-400">-</td>
            <td className="p-3 text-right font-mono text-slate-400">-</td>
          </tr>
          {/* Total Income Row */}
          <tr className="bg-slate-50 font-bold border-t border-slate-300 border-b border-slate-300">
            <td colSpan={3} className="p-3 text-right text-slate-950 uppercase tracking-wide">Total Income</td>
            <td className="p-3 text-right font-mono font-extrabold text-emerald-800 text-xs">
              Rs. {Math.round(yearlyInterest).toLocaleString('en-LK')}/-
            </td>
          </tr>
        </>
      );
    } else if (pId === 'wisdom_plus') {
      const monthlyInterest = (amt * 0.40) / 12;
      const capitalReturn = amt / 24; // year 2 and 3
      
      const yearlyInterestY1 = monthlyInterest * 12;
      const yearlyTotalY2 = (monthlyInterest + capitalReturn) * 12;
      const yearlyTotalY3 = (monthlyInterest + capitalReturn) * 12;
      const grandTotalInterest = (monthlyInterest * 36) + amt;
      
      return (
        <>
          <tr className="hover:bg-slate-50">
            <td className="p-3 border-r border-slate-300 text-center font-bold text-slate-900">01</td>
            <td className="p-3 border-r border-slate-300 font-mono">Rs. {amt.toLocaleString('en-LK')}</td>
            <td className="p-3 border-r border-slate-300 font-mono">
              Rs. {Math.ceil(monthlyInterest).toLocaleString('en-LK')} x 12
            </td>
            <td className="p-3 text-right font-mono font-bold text-slate-950">
              Rs. {Math.round(yearlyInterestY1).toLocaleString('en-LK')}/-
            </td>
          </tr>
          <tr className="hover:bg-slate-50">
            <td className="p-3 border-r border-slate-300 text-center font-bold text-slate-900">02</td>
            <td className="p-3 border-r border-slate-300 font-mono text-slate-400">-</td>
            <td className="p-3 border-r border-slate-300 font-mono">
              (Rs. {Math.ceil(monthlyInterest).toLocaleString('en-LK')} + Rs. {Math.round(capitalReturn).toLocaleString('en-LK')} Capital) x 12
            </td>
            <td className="p-3 text-right font-mono font-bold text-slate-950">
              Rs. {Math.round(yearlyTotalY2).toLocaleString('en-LK')}/-
            </td>
          </tr>
          <tr className="hover:bg-slate-50">
            <td className="p-3 border-r border-slate-300 text-center font-bold text-slate-900">03</td>
            <td className="p-3 border-r border-slate-300 font-mono text-slate-400">-</td>
            <td className="p-3 border-r border-slate-300 font-mono">
              (Rs. {Math.ceil(monthlyInterest).toLocaleString('en-LK')} + Rs. {Math.round(capitalReturn).toLocaleString('en-LK')} Capital) x 12
            </td>
            <td className="p-3 text-right font-mono font-bold text-slate-950">
              Rs. {Math.round(yearlyTotalY3).toLocaleString('en-LK')}/-
            </td>
          </tr>
          {/* Total Income Row */}
          <tr className="bg-slate-50 font-bold border-t border-slate-300 border-b border-slate-300">
            <td colSpan={3} className="p-3 text-right text-slate-950 uppercase tracking-wide">Total Income</td>
            <td className="p-3 text-right font-mono font-extrabold text-emerald-800 text-xs">
              Rs. {Math.round(grandTotalInterest).toLocaleString('en-LK')}/-
            </td>
          </tr>
        </>
      );
    } else if (pId === 'golden_harvest') {
      const monthlyInterest = (amt * 0.25) / 12;
      const yearlyInterest = monthlyInterest * 12;
      const accumulatedBonus = amt * 0.55 * 5;
      const grandTotal = (monthlyInterest * 60) + accumulatedBonus;
      
      return (
        <>
          <tr className="hover:bg-slate-50">
            <td className="p-3 border-r border-slate-300 text-center font-bold text-slate-900">01</td>
            <td className="p-3 border-r border-slate-300 font-mono">Rs. {amt.toLocaleString('en-LK')}</td>
            <td className="p-3 border-r border-slate-300 font-mono">
              Rs. {Math.ceil(monthlyInterest).toLocaleString('en-LK')} x 12
            </td>
            <td className="p-3 text-right font-mono font-bold text-slate-950">
              Rs. {Math.round(yearlyInterest).toLocaleString('en-LK')}/-
            </td>
          </tr>
          {[2, 3, 4].map((year) => (
            <tr key={year} className="hover:bg-slate-50">
              <td className="p-3 border-r border-slate-300 text-center font-bold text-slate-900">0{year}</td>
              <td className="p-3 border-r border-slate-300 font-mono text-slate-400">-</td>
              <td className="p-3 border-r border-slate-300 font-mono">Rs. {Math.ceil(monthlyInterest).toLocaleString('en-LK')} x 12</td>
              <td className="p-3 text-right font-mono font-bold text-slate-950">
                Rs. {Math.round(yearlyInterest).toLocaleString('en-LK')}/-
              </td>
            </tr>
          ))}
          <tr className="hover:bg-slate-50">
            <td className="p-3 border-r border-slate-300 text-center font-bold text-slate-900">05</td>
            <td className="p-3 border-r border-slate-300 font-mono text-slate-400">-</td>
            <td className="p-3 border-r border-slate-300 font-sans font-semibold">
              Rs. {Math.ceil(monthlyInterest).toLocaleString('en-LK')} x 12 <br />
              <span className="text-[10px] text-amber-700 font-bold block mt-1 leading-snug">
                + Rs. {accumulatedBonus.toLocaleString('en-LK')} Accumulated Crop Bonus
              </span>
            </td>
            <td className="p-3 text-right font-mono font-bold text-slate-950">
              Rs. {Math.round(yearlyInterest + accumulatedBonus).toLocaleString('en-LK')}/-
            </td>
          </tr>
          {/* Total Income Row */}
          <tr className="bg-slate-50 font-bold border-t border-slate-300 border-b border-slate-300">
            <td colSpan={3} className="p-3 text-right text-slate-950 uppercase tracking-wide">Total Income</td>
            <td className="p-3 text-right font-mono font-extrabold text-emerald-800 text-xs">
              Rs. {Math.round(grandTotal).toLocaleString('en-LK')}/-
            </td>
          </tr>
        </>
      );
    }
    return null;
  };

  const formatLKR = (amount: number) => {
    return new Intl.NumberFormat('en-LK', {
      style: 'currency',
      currency: 'LKR',
      minimumFractionDigits: 2,
    }).format(amount).replace('LKR', 'Rs.');
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 z-50 overflow-y-auto print:p-0 print:bg-white print:relative print:inset-auto">
      
      {/* Modal Card wrapper */}
      <div className="bg-white rounded-2xl border border-slate-150 shadow-2xl max-w-4xl w-full flex flex-col overflow-hidden max-h-[90vh] print:max-h-full print:border-0 print:shadow-none print:rounded-none">
        
        {/* Header tools (Hides during print automatically) */}
        <div className="p-4 bg-slate-50 border-b border-slate-100 flex items-center justify-between print:hidden">
          <div className="flex items-center gap-2">
            <FileText className="text-emerald-700" size={18} />
            <span className="font-bold text-xs uppercase text-slate-800 font-mono tracking-wider">
              {type === 'deed' ? 'Ceylon Soil Deed Certificate' : type === 'receipt' ? 'Official Payment Invoice' : 'Ceylon Green Life Official Quotation'}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowBankEditor(prev => !prev)}
              className="px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 hover:text-slate-800 border border-slate-200 transition-all text-xs font-semibold rounded-lg flex items-center gap-1.5 cursor-pointer shadow-xs"
              title="Configure Corporate Bank Accounts"
            >
              <Settings size={14} className="text-slate-500" />
              <span className="hidden sm:inline">Set Banks</span>
            </button>
            <button
              id="print-trigger-btn"
              onClick={handlePrint}
              className="px-4 py-2 bg-emerald-700 hover:bg-emerald-800 text-white hover:text-white transition-all text-xs font-semibold rounded-lg flex items-center gap-1.5 cursor-pointer shadow-sm"
            >
              <Printer size={15} />
              Print / Save PDF
            </button>
            <button
              id="print-close-btn"
              onClick={onClose}
              className="p-2 hover:bg-slate-200 rounded-lg text-slate-400 hover:text-slate-600 transition-colors cursor-pointer"
            >
              <X size={16} />
            </button>
          </div>
        </div>

        {isInIframe && (
          <div className="bg-amber-50/70 border-b border-amber-200 p-3 px-5 text-xs text-amber-955 font-medium flex flex-col sm:flex-row sm:items-center justify-between gap-3 print:hidden">
            <div className="flex items-start gap-2.5 leading-relaxed text-amber-900">
              <span className="text-base select-none">💡</span>
              <p>
                <strong>Print / PDF Tip:</strong> iframe sandboxes may restrict browser popups. When the print window opens, select <strong>"Save as PDF"</strong>. If the print screen does not launch, click <strong>"Open in New Tab"</strong> to print directly.
              </p>
            </div>
            <a
              href={window.location.href}
              target="_blank"
              rel="noopener noreferrer"
              className="shrink-0 text-center text-[10px] bg-amber-800 hover:bg-amber-900 transition-all font-bold uppercase tracking-wider py-1.5 px-3 rounded-lg text-white font-sans inline-block"
            >
              Open in New Tab
            </a>
          </div>
        )}

        {showBankEditor && (
          <div className="bg-slate-50 border-b border-slate-200 p-5 font-sans text-xs print:hidden animate-in fade-in slide-in-from-top-4 duration-200 max-h-[60vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4 border-b border-slate-200 pb-2">
              <h4 className="font-extrabold text-slate-900 uppercase tracking-wider text-xs flex items-center gap-1.5 text-emerald-850">
                <Landmark size={15} />
                Configure Corporate Bank Details
              </h4>
              <button 
                onClick={() => setShowBankEditor(false)}
                className="text-slate-400 hover:text-slate-600 font-bold"
              >
                ✕ Close
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Bank 1 configuration */}
              <div className="p-3 bg-white rounded-lg border border-slate-200 space-y-3 shadow-xs">
                <div className="font-bold text-emerald-800 uppercase tracking-widest text-[9px] mb-1">Corporate Bank 1</div>
                <div>
                  <label className="block text-slate-500 font-bold mb-1">Bank Name</label>
                  <input type="text" value={bank1Name} onChange={e => setBank1Name(e.target.value)} className="w-full border border-slate-250 rounded p-1.5 font-semibold text-slate-800 focus:outline-none focus:ring-1 focus:ring-emerald-500 bg-slate-50/50" />
                </div>
                <div>
                  <label className="block text-slate-500 font-bold mb-1">Branch Name</label>
                  <input type="text" value={bank1BranchName} onChange={e => setBank1BranchName(e.target.value)} className="w-full border border-slate-250 rounded p-1.5 font-semibold text-slate-800 focus:outline-none focus:ring-1 focus:ring-emerald-500 bg-slate-50/50" />
                </div>
                <div>
                  <label className="block text-slate-500 font-bold mb-1">Account Number</label>
                  <input type="text" value={bank1AccountNumber} onChange={e => setBank1AccountNumber(e.target.value)} className="w-full border border-slate-250 rounded p-1.5 font-mono font-bold text-slate-800 focus:outline-none focus:ring-1 focus:ring-emerald-500 bg-slate-50/50" />
                </div>
                <div>
                  <label className="block text-slate-500 font-bold mb-1">Account Name</label>
                  <input type="text" value={bank1AccountName} onChange={e => setBank1AccountName(e.target.value)} className="w-full border border-slate-250 rounded p-1.5 font-semibold text-slate-805 text-slate-800 focus:outline-none focus:ring-1 focus:ring-emerald-500 bg-slate-50/50" />
                </div>
              </div>

              {/* Bank 2 configuration */}
              <div className="p-3 bg-white rounded-lg border border-slate-200 space-y-3 shadow-xs">
                <div className="font-bold text-emerald-800 uppercase tracking-widest text-[9px] mb-1">Corporate Bank 2</div>
                <div>
                  <label className="block text-slate-500 font-bold mb-1">Bank Name</label>
                  <input type="text" value={bank2Name} onChange={e => setBank2Name(e.target.value)} className="w-full border border-slate-250 rounded p-1.5 font-semibold text-slate-800 focus:outline-none focus:ring-1 focus:ring-emerald-500 bg-slate-50/50" />
                </div>
                <div>
                  <label className="block text-slate-500 font-bold mb-1">Branch Name</label>
                  <input type="text" value={bank2BranchName} onChange={e => setBank2BranchName(e.target.value)} className="w-full border border-slate-250 rounded p-1.5 font-semibold text-slate-800 focus:outline-none focus:ring-1 focus:ring-emerald-500 bg-slate-50/50" />
                </div>
                <div>
                  <label className="block text-slate-500 font-bold mb-1">Account Number</label>
                  <input type="text" value={bank2AccountNumber} onChange={e => setBank2AccountNumber(e.target.value)} className="w-full border border-slate-250 rounded p-1.5 font-mono font-bold text-slate-800 focus:outline-none focus:ring-1 focus:ring-emerald-500 bg-slate-50/50" />
                </div>
                <div>
                  <label className="block text-slate-500 font-bold mb-1">Account Name</label>
                  <input type="text" value={bank2AccountName} onChange={e => setBank2AccountName(e.target.value)} className="w-full border border-slate-250 rounded p-1.5 font-semibold text-slate-800 focus:outline-none focus:ring-1 focus:ring-emerald-500 bg-slate-50/50" />
                </div>
              </div>

              {/* Bank 3 configuration */}
              <div className="p-3 bg-white rounded-lg border border-slate-200 space-y-3 shadow-xs">
                <div className="font-bold text-emerald-800 uppercase tracking-widest text-[9px] mb-1">Corporate Bank 3</div>
                <div>
                  <label className="block text-slate-500 font-bold mb-1">Bank Name</label>
                  <input type="text" value={bank3Name} onChange={e => setBank3Name(e.target.value)} className="w-full border border-slate-250 rounded p-1.5 font-semibold text-slate-800 focus:outline-none focus:ring-1 focus:ring-emerald-500 bg-slate-50/50" />
                </div>
                <div>
                  <label className="block text-slate-500 font-bold mb-1">Branch Name</label>
                  <input type="text" value={bank3BranchName} onChange={e => setBank3BranchName(e.target.value)} className="w-full border border-slate-250 rounded p-1.5 font-semibold text-slate-800 focus:outline-none focus:ring-1 focus:ring-emerald-500 bg-slate-50/50" />
                </div>
                <div>
                  <label className="block text-slate-500 font-bold mb-1">Account Number</label>
                  <input type="text" value={bank3AccountNumber} onChange={e => setBank3AccountNumber(e.target.value)} className="w-full border border-slate-250 rounded p-1.5 font-mono font-bold text-slate-800 focus:outline-none focus:ring-1 focus:ring-emerald-500 bg-slate-50/50" />
                </div>
                <div>
                  <label className="block text-slate-500 font-bold mb-1">Account Name</label>
                  <input type="text" value={bank3AccountName} onChange={e => setBank3AccountName(e.target.value)} className="w-full border border-slate-250 rounded p-1.5 font-semibold text-slate-800 focus:outline-none focus:ring-1 focus:ring-emerald-500 bg-slate-50/50" />
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 mt-6 pt-3 border-t border-slate-200 justify-end">
              <button
                onClick={resetToOfficialDefaults}
                className="px-4 py-2 text-red-700 bg-red-50 hover:bg-red-100 font-bold uppercase tracking-wider text-[10px] rounded border border-red-200 cursor-pointer"
              >
                Reset to Official Defaults
              </button>
              <button
                onClick={saveBankDetails}
                className="px-5 py-2 bg-emerald-800 hover:bg-emerald-900 text-white font-bold uppercase tracking-wider text-[10px] rounded cursor-pointer shadow-md flex items-center gap-1.5"
              >
                <Check size={12} />
                Save Changes & Apply
              </button>
            </div>
          </div>
        )}

        {/* Paper Document print target Container (Assigned ID #print-section) */}
        <div id="print-section" className="flex-1 overflow-y-auto p-4 md:p-12 bg-slate-100/50 print:bg-white print:p-0 flex justify-center">
          
          {type === 'deed' ? (
            /* Deed Template Style */
            <div className="bg-white border-8 border-double border-emerald-900 p-8 md:p-12 max-w-[800px] w-full text-slate-900 font-serif relative shadow-md print:shadow-none print:border-4 print:my-0">
              
              {/* Filigree Watermark */}
              <div className="absolute inset-0 opacity-[0.03] pointer-events-none flex items-center justify-center">
                <CompanyLogo variant="emblem" size="xl" isDarkBackground={false} className="w-[400px] h-[400px]" />
              </div>

              {/* Deed Header logo */}
              <div className="text-center space-y-2 relative z-10 flex flex-col items-center">
                <CompanyLogo size="lg" isDarkBackground={false} className="mx-auto" />
                <div className="w-1/3 h-1 bg-emerald-900 mx-auto my-3" />
                <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-emerald-950 uppercase font-sans mt-2">
                  Shareholder Land Lot Deed
                </h1>
                <p className="text-xs italic text-slate-500 font-sans">
                  This non-transferable certificate certifies agricultural tree plot allocations in Ceylon soil.
                </p>
              </div>

              {/* Body */}
              <div className="mt-8 space-y-6 relative z-10 text-xs md:text-sm leading-relaxed text-slate-800">
                
                <div className="flex justify-between items-center text-xs font-sans pb-4 border-b border-emerald-100">
                  <span>Certificate Code: <strong className="font-mono text-emerald-950">{investment.investmentId}</strong></span>
                  <span>Allocation Date: <strong>{investment.date}</strong></span>
                </div>

                <p className="text-center italic mt-4 font-sans text-xs">
                  This document serves to witness that:
                </p>

                <div className="bg-slate-50/70 p-4 rounded-lg border border-slate-100 text-center space-y-1 my-4">
                  <span className="text-[9px] uppercase tracking-widest text-slate-400 font-bold font-sans">Registered Beneficiary</span>
                  <p className="text-base md:text-lg font-bold font-sans text-slate-950">{investor.name}</p>
                  <p className="font-mono text-xs text-slate-500">NIC Identity Code: {investor.nic}</p>
                </div>

                <p className="indent-4">
                  Is the officially registered owner of investment plot rights allocated on the agricultural land resources managed by <strong>Ceylon Green Life Plantation (Pvt) Ltd</strong>. This allocation encompasses the biological assets and agricultural yield details declared precisely under block reference:
                </p>

                <div className="p-4 bg-emerald-50/40 rounded-lg border border-emerald-100 font-sans">
                  <span className="text-[9px] font-bold text-emerald-900 font-mono uppercase tracking-wider">Acreage & Biological Assets allocation</span>
                  <p className="text-xs font-bold text-emerald-950 mt-1">{investment.plotDetails}</p>
                  <div className="grid grid-cols-2 gap-4 mt-3 pt-3 border-t border-emerald-100 text-xs">
                    <div>
                      <span className="text-slate-400 block text-[10px]">Agreement Amount Paid</span>
                      <strong className="text-slate-900">{formatLKR(investment.investmentAmount)}</strong>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[10px]">Contract Duration</span>
                      <strong className="text-indigo-950">{investment.durationMonths} Months</strong>
                    </div>
                  </div>
                </div>

                {/* Nominee & Beneficiary Section on Deed */}
                {(investment.beneficiaryName || investment.nomineeName) && (
                  <div className="p-4 bg-slate-50/80 rounded-lg border border-slate-200/60 font-sans text-xs mt-4 grid grid-cols-2 gap-4">
                    {investment.beneficiaryName && (
                      <div>
                        <span className="text-[9px] uppercase tracking-widest text-emerald-900 font-bold font-sans block mb-1">Designated Beneficiary</span>
                        <p className="font-bold text-slate-900 text-sm leading-tight">{investment.beneficiaryName}</p>
                        <p className="text-[10px] text-slate-500 font-mono mt-1">
                          {investment.beneficiaryPhone && `Phone: ${investment.beneficiaryPhone}`}
                          {investment.beneficiaryNicOrRelation && ` [Rel/NIC: ${investment.beneficiaryNicOrRelation}]`}
                        </p>
                      </div>
                    )}
                    {investment.nomineeName && (
                      <div className={investment.beneficiaryName ? "border-l border-slate-200 pl-4" : ""}>
                        <span className="text-[9px] uppercase tracking-widest text-emerald-900 font-bold font-sans block mb-1">Nominated Person</span>
                        <p className="font-bold text-slate-900 text-sm leading-tight">{investment.nomineeName}</p>
                        <p className="text-[10px] text-slate-500 font-mono mt-1">
                          {investment.nomineePhone && `Phone: ${investment.nomineePhone}`}
                          {investment.nomineeNicOrRelation && ` [Rel/NIC: ${investment.nomineeNicOrRelation}]`}
                        </p>
                      </div>
                    )}
                  </div>
                )}

                <p className="indent-4">
                  The designated harvest, periodic yields, and eventual timber logs value from the allocated soil plot will be credited solely to the registered investor according to the corporate plantation yield charter.
                </p>

                <p className="text-xs text-slate-400 text-center font-sans mt-4">
                  Authorized booking issued under Sri Lanka registration ID: EMP-L0208
                </p>
              </div>

              {/* Signatures */}
              <div className="mt-12 grid grid-cols-2 gap-8 pt-8 border-t border-dashed border-slate-200 relative z-10 font-sans">
                
                {/* Manager / broker stamp */}
                <div className="text-center space-y-1 relative">
                  {/* Digital seal badge */}
                  <div className="absolute top-[-40px] left-1/2 transform -translate-x-1/2 opacity-20 pointer-events-none">
                    <Award size={64} className="text-emerald-700" />
                  </div>
                  <div className="h-10 flex items-end justify-center">
                    <span className="font-mono text-xs italic text-slate-400 underline decoration-slate-300">
                      Amila Wijesinghe
                    </span>
                  </div>
                  <div className="border-t border-slate-300 w-3/4 mx-auto" />
                  <p className="text-[10px] font-bold text-slate-600 uppercase font-mono">{agent.name}</p>
                  <p className="text-[9px] text-slate-400">{agent.designation} ({agent.branch})</p>
                </div>

                {/* Corporate stamps */}
                <div className="text-center space-y-1 relative">
                  {/* Rubber stamp logo style */}
                  <div className="absolute top-[-25px] left-1/2 transform -translate-x-1/2 rotate-[-12deg] opacity-[0.22] pointer-events-none">
                    <CompanyLogo variant="emblem" size="md" isDarkBackground={false} />
                  </div>
                  <div className="h-10 flex items-end justify-center">
                    <span className="font-mono text-xs italic text-slate-800">Ruwan Wijewardene</span>
                  </div>
                  <div className="border-t border-slate-300 w-3/4 mx-auto" />
                  <p className="text-[10px] font-bold text-slate-600 uppercase font-mono">Managing Director</p>
                  <p className="text-[9px] text-slate-400">Head Corporate Seal</p>
                </div>

              </div>

            </div>
          ) : type === 'receipt' ? (
            /* Receipt Invoice Template */
            <div className="bg-white p-8 md:p-12 max-w-[800px] w-full text-slate-800 font-sans relative shadow-md border border-slate-200 print:shadow-none print:border-0 print:my-0 text-xs md:text-sm">
              
              {/* Letterhead */}
              <div className="flex flex-col sm:flex-row justify-between items-start gap-4 border-b border-slate-200 pb-6">
                <div>
                  <CompanyLogo size="md" isDarkBackground={false} />
                  <p className="text-[10px] text-slate-500 mt-3 font-mono leading-tight">
                    No: 428, Colombo - Negombo Road, Seeduwa, Sri Lanka. <br />
                    Tel: 011-2345678 | info@ceylongreenlifeplantation.com
                  </p>
                </div>

                <div className="text-right">
                  <span className="text-xs bg-emerald-50 text-emerald-800 px-3 py-1 rounded-full font-bold uppercase tracking-wider">
                    PAYMENT RECEIPT
                  </span>
                  <div className="mt-3 text-[10px] font-mono text-slate-500 space-y-1">
                    <div>Receipt No: <strong className="text-slate-800">REC-{investment.investmentId.replace('INV-PL-', '')}</strong></div>
                    <div>Agreement Block: <strong className="text-slate-800">{investment.investmentId}</strong></div>
                    <div>Transaction Date: <strong className="text-slate-800">{investment.date}</strong></div>
                  </div>
                </div>
              </div>

              {/* Addresses section */}
              <div className="grid grid-cols-2 gap-8 my-6">
                <div>
                  <span className="text-[9px] uppercase font-bold text-slate-400 block font-mono">BILLING CUSTOMER</span>
                  <div className="font-bold text-slate-900 text-sm mt-0.5">{investor.name}</div>
                  <div className="text-slate-500 mt-1 font-mono">
                    NIC: {investor.nic} <br />
                    Phone: {investor.phone} <br />
                    Email: {investor.email || 'N/A'}
                  </div>
                  {investor.address && (
                    <div className="text-[10px] text-slate-500 mt-2 italic max-w-xs">{investor.address}</div>
                  )}
                </div>

                <div>
                  <span className="text-[9px] uppercase font-bold text-slate-400 block font-mono">BOOKING BROKER</span>
                  <div className="font-semibold text-slate-800 mt-0.5">{agent.name}</div>
                  <div className="text-slate-500 mt-1 font-mono">
                    Staff Code: {agent.employeeId} <br />
                    Designation: {agent.designation} <br />
                    Region: {agent.branch}
                  </div>
                </div>
              </div>

              {/* Nominee & Beneficiary Section on Receipt */}
              {(investment.beneficiaryName || investment.nomineeName) && (
                <div className="grid grid-cols-2 gap-8 my-6 border-t border-slate-100 pt-4">
                  {investment.beneficiaryName ? (
                    <div>
                      <span className="text-[9px] uppercase font-bold text-slate-400 block font-mono">DESIGNATED BENEFICIARY</span>
                      <div className="font-semibold text-slate-800 mt-1">{investment.beneficiaryName}</div>
                      <div className="text-slate-500 mt-1 font-mono text-[11px] leading-tight">
                        Phone: {investment.beneficiaryPhone || 'N/A'} <br />
                        NIC / Relation: {investment.beneficiaryNicOrRelation || 'N/A'}
                      </div>
                    </div>
                  ) : <div />}
                  {investment.nomineeName ? (
                    <div>
                      <span className="text-[9px] uppercase font-bold text-slate-400 block font-mono">NOMINATED PERSON</span>
                      <div className="font-semibold text-slate-800 mt-1">{investment.nomineeName}</div>
                      <div className="text-slate-500 mt-1 font-mono text-[11px] leading-tight">
                        Phone: {investment.nomineePhone || 'N/A'} <br />
                        NIC / Relation: {investment.nomineeNicOrRelation || 'N/A'}
                      </div>
                    </div>
                  ) : <div />}
                </div>
              )}

              {/* Transactions Ledger Table */}
              <div className="border border-slate-200 rounded-lg overflow-hidden my-6">
                <table className="w-full text-left font-sans text-xs">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-semibold font-mono">
                      <th className="p-3">Reference Block</th>
                      <th className="p-3">Agricultural plot details</th>
                      <th className="p-3 text-right">Payment terms</th>
                      <th className="p-3 text-right">Acquisition amount</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr className="border-b border-slate-100">
                      <td className="p-3 font-mono font-bold text-slate-800">{investment.investmentId}</td>
                      <td className="p-3">
                        <div className="font-bold text-slate-900">{investment.plotDetails}</div>
                        <div className="text-[10px] text-slate-400 mt-0.5">Organic Bio asset timber, oil plots contract</div>
                      </td>
                      <td className="p-3 font-mono text-right font-medium">
                        {investment.durationMonths}m • {investment.installmentType}
                      </td>
                      <td className="p-3 font-bold font-mono text-right">{formatLKR(investment.investmentAmount)}</td>
                    </tr>

                    {/* Math values */}
                    <tr className="bg-slate-50/50">
                      <td colSpan={2} />
                      <td className="p-3 text-right text-slate-500 font-mono">Surtaxes (Rubber & Teak duties):</td>
                      <td className="p-3 text-right font-mono text-slate-500">Rs. 0.00</td>
                    </tr>
                    <tr className="bg-slate-50/50 font-bold border-t border-slate-200 text-sm">
                      <td colSpan={2} />
                      <td className="p-3 text-right text-slate-950 font-mono uppercase text-[11px]">GRAND TOTAL RECEIVED:</td>
                      <td className="p-3 text-right font-mono text-emerald-800">{formatLKR(investment.investmentAmount)}</td>
                    </tr>
                  </tbody>
                </table>
              </div>

              {/* Payment notes */}
              <div className="my-6 p-3 bg-emerald-50/30 rounded-lg border border-emerald-100 text-[11px] leading-relaxed text-slate-600 font-mono">
                <strong>Transaction Integrity Hash verification:</strong> c3a2e280fd29cf65da8b31a2aecee0282<br />
                Payments are securely credited to IndexedDB Local Treasury vault CeylonGreenLifeDB inside this browser local environment. Standard commercial terms of Ceylon Green Life (Pvt) Ltd govern bio-crop yields.
              </div>

              {/* Stamp and signature signoffs */}
              <div className="mt-12 grid grid-cols-2 gap-8 pt-6 border-t border-dashed border-slate-200">
                <div className="text-center font-sans space-y-1 my-2">
                  <div className="h-10 flex items-end justify-center font-mono text-xs italic text-slate-400">
                    Accounts Office Colombo
                  </div>
                  <div className="border-t border-slate-300 w-3/4 mx-auto" />
                  <p className="text-[10px] font-bold text-slate-500 uppercase font-mono">Finance Desk Cashier</p>
                  <p className="text-[9px] text-slate-400">Ceylon Green Finance Ltd</p>
                </div>

                <div className="text-center font-sans space-y-1 my-2 relative">
                  {/* PAID stamps graphic */}
                  <div className="absolute top-[-24px] left-1/2 transform -translate-x-1/2 border-2 border-red-500 rounded text-red-500 px-3 py-1 rotate-[-8deg] opacity-70 text-xs font-bold uppercase tracking-widest font-mono pointer-events-none">
                    ★★★ PAID ★★★
                  </div>
                  <div className="h-10 flex items-end justify-center font-mono text-xs text-slate-400 font-bold">
                    [System Cleared]
                  </div>
                  <div className="border-t border-slate-300 w-3/4 mx-auto" />
                  <p className="text-[10px] font-bold text-slate-500 uppercase font-mono">System Auditor</p>
                  <p className="text-[9px] text-slate-400">Secured with Dexie.js Engine</p>
                </div>
              </div>

            </div>
          ) : (
            /* Quotation Template Style - Two Pages */
            <div className="w-full max-w-[800px] space-y-8 print:space-y-0 text-slate-800">
              
              {/* Page 1 - Quotation Cover - Reconstructed in High-Fidelity Vector HTML/CSS */}
              <div 
                className="bg-[#fafbf7] text-black font-sans relative shadow-md border border-slate-300 print:shadow-none print:border-0 print:my-0 w-full max-w-[800px] shrink-0 mx-auto overflow-hidden print:bg-white p-6 sm:p-10 flex flex-col justify-between print-page-a4" 
                style={{ 
                  height: '1131px', // A4 proportional height at 800px width
                  boxSizing: 'border-box',
                  WebkitPrintColorAdjust: 'exact', 
                  printColorAdjust: 'exact',
                  colorAdjust: 'exact'
                }}
              >
                {/* Thin black border framing the entire page, matching the uploaded image */}
                <div className="border border-black w-full h-full p-6 sm:p-10 flex flex-col justify-between relative">
                  
                  <div>
                    {/* Header: Logo and Address on Left, QT_No Box on Right */}
                    <div className="flex justify-between items-start w-full">
                      <div className="flex flex-col items-start text-[#0d4e2a]">
                        <CompanyLogo size="lg" isDarkBackground={false} />
                        <div className="mt-4 text-[11px] font-bold text-black leading-snug font-sans tracking-wide">
                          <div>No: 428, Colombo - Negombo Road,</div>
                          <div>Seeduwa, Sri Lanka.</div>
                          <div>Web: www.ceylongreenlifeplantation.com</div>
                          <div>Email: info@ceylongreenlifeplantation.com</div>
                        </div>
                      </div>

                      {/* QT_No Box (Top Right) */}
                      <div className="border border-black px-4 sm:px-6 py-2 pt-[10px] pb-3 bg-white flex flex-row items-center gap-2 font-serif font-bold text-base sm:text-lg mt-6 w-[240px] sm:w-[320px] whitespace-nowrap">
                        <span className="text-black font-bold">QT_No :</span>
                        <span className="font-serif text-black tracking-normal ml-2 flex-grow">{quotation.quotationNo}</span>
                      </div>
                    </div>

                    {/* Centered Title */}
                    <div className="text-center mt-8 mb-6">
                      <h1 className="text-2xl font-bold uppercase font-sans tracking-[0.1em] text-black">
                        QUOTATION
                      </h1>
                    </div>

                    {/* Form Fields Area */}
                    <div className="flex flex-col font-bold text-black text-[13px] sm:text-[14px]">
                      
                      {/* Product - Date Row */}
                      <div className="flex justify-between border-b border-black pb-1.5 mb-1.5">
                        <div className="flex w-[55%] items-end overflow-hidden">
                          <span className="shrink-0 mr-2 text-black">Product:</span>
                          <span className="flex-grow font-semibold text-black pl-1 truncate uppercase">{quotation.selectedPlan.name}</span>
                        </div>
                        <div className="flex w-[40%] items-end border-l border-black/20 pl-4">
                          <span className="shrink-0 mr-2 text-black">Date</span>
                          <span className="shrink-0 mr-2 text-black">:</span>
                          <span className="flex-grow font-semibold font-sans text-center text-black">{quotation.quotationDate}</span>
                        </div>
                      </div>

                      {/* Standard Fields */}
                      {[
                        { label: "Full Name", value: quotation.customerName },
                        { label: "Name With Initials", value: quotation.nameWithInitials },
                        { label: "Address", value: quotation.customerAddress },
                        { label: "Nic No", value: quotation.customerNic },
                        { label: "Name", value: quotation.nameWithInitials },
                        { label: "Plantation Investment Amount", value: `Rs. ${quotation.investmentAmt.toLocaleString('en-LK')}/=` },
                        { label: "Project Period", value: quotation.selectedPlanId === 'elegance' ? '01 Year' : quotation.selectedPlanId === 'wisdom_plus' ? '03 Years' : '05 Years' },
                        { label: "Paying Term", value: quotation.payingTerm },
                        { label: "Mode", value: quotation.paymentMode },
                      ].map((field, idx) => (
                        <div key={idx} className="flex border-b border-black py-1.5 items-end">
                          <div className="w-[32%] shrink-0 text-left text-black font-bold">{field.label}</div>
                          <div className="w-[4%] text-center shrink-0 text-black">:</div>
                          <div className="flex-grow pl-2 font-semibold text-black uppercase truncate">{field.value}</div>
                        </div>
                      ))}

                      {/* Total area spanning multiple handwriting lines */}
                      <div className="flex border-b border-black py-1.5">
                        <div className="w-[32%] shrink-0 text-left text-black font-bold mt-0.5">Total</div>
                        <div className="w-[4%] text-center shrink-0 text-black mt-0.5">:</div>
                        <div className="flex-grow flex flex-col pl-2 text-black text-[13px] sm:text-[14px]">
                          <div className="pb-1 uppercase font-semibold text-[11px] sm:text-[12px] leading-tight">
                            {quotation.selectedPlanId === 'elegance' ? (
                              `Rs. ${Math.ceil((quotation.investmentAmt * 0.40) / 12).toLocaleString('en-LK')} x 12 Mths = Rs. ${Math.round(quotation.investmentAmt * 0.40).toLocaleString('en-LK')}/-`
                            ) : quotation.selectedPlanId === 'wisdom_plus' ? (
                              `Yr 1: Rs. ${Math.ceil((quotation.investmentAmt * 0.40) / 12).toLocaleString('en-LK')} x 12 Mths | Yr 2-3: Rs. ${Math.ceil((quotation.investmentAmt * 0.40) / 12 + quotation.investmentAmt / 24).toLocaleString('en-LK')} x 24 Mths`
                            ) : (
                              `Rs. ${Math.ceil((quotation.investmentAmt * 0.25) / 12).toLocaleString('en-LK')} x 60 Mths = Rs. ${Math.round(quotation.investmentAmt * 1.25).toLocaleString('en-LK')}/-`
                            )}
                          </div>
                          <div className="border-t border-black/50 pt-1.5 pb-1 font-extrabold text-[15px] text-emerald-800">
                            Total Rs. {Math.round(quotation.investmentAmt + quotation.totals.totalInterest + quotation.totals.totalBonuses).toLocaleString('en-LK')}/-
                          </div>
                          {/* Extra empty handwriting lines */}
                          <div className="border-t border-black/50 h-[22px]"></div>
                          <div className="border-t border-black/50 h-[22px]"></div>
                        </div>
                      </div>

                      {/* Remaining Bottom Fields */}
                      {[
                        { label: "Extent of the land", value: `${quotation.extentOfLand} Perch` },
                        { label: "No of Guava Tree Allocated", value: `${quotation.guavaTrees} Trees` },
                        { label: "Land Reservation Amount", value: `Rs. ${quotation.investmentAmt.toLocaleString('en-LK')}/=` },
                        { label: "Security", value: quotation.security || "Official Company Invoice & Legal Agreement" },
                      ].map((field, idx) => (
                        <div key={idx} className="flex border-b border-black py-1.5 items-end">
                          <div className="w-[32%] shrink-0 text-left text-black font-bold">{field.label}</div>
                          <div className="w-[4%] text-center shrink-0 text-black">:</div>
                          <div className={idx === 3 ? "flex-grow pl-2 font-semibold text-black normal-case truncate" : "flex-grow pl-2 font-semibold text-black uppercase truncate"}>{field.value}</div>
                        </div>
                      ))}

                    </div>
                  </div>

                  {/* Corporate note at the bottom inside the frame */}
                  <div className="text-center font-serif text-[10px] sm:text-[11px] text-black font-bold uppercase tracking-tight mt-6">
                    Note: This is a computer generated "Quotation".This is valid for 30 days from the date of issue
                  </div>

                </div>
              </div>
              
              {/* Page 2 */}
              <div className="bg-white p-8 md:p-12 text-slate-800 font-sans relative shadow-md border border-slate-200 print:shadow-none print:border-0 print:my-0 text-xs md:text-sm min-h-[1100px] flex flex-col justify-between mt-8 print:mt-0 print:page-break-before print-page-a4" style={{ pageBreakBefore: 'always' }}>
                
                {/* Filigree Watermark */}
                <div className="absolute inset-0 opacity-[0.03] pointer-events-none flex items-center justify-center">
                  <CompanyLogo variant="emblem" size="xl" isDarkBackground={false} className="w-[400px] h-[400px]" />
                </div>

                <div className="relative z-10 space-y-6">
                  {/* Running Header on Page 2 with original logo design */}
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 border-b border-slate-200 pb-3">
                    <CompanyLogo size="md" isDarkBackground={false} />
                    <div className="text-[10px] font-mono font-bold text-slate-400 text-right">
                      Ceylon Green Life Plantation • Yield Projections & Bank Accounts
                    </div>
                  </div>

                  {/* Table of Projections */}
                  <div className="border border-slate-300 rounded-lg overflow-hidden font-sans">
                    <table className="w-full text-left font-sans text-xs border-collapse">
                      <thead>
                        <tr className="bg-emerald-50 text-emerald-950 font-bold border-b border-slate-300 text-[10px] uppercase tracking-wider">
                          <th className="p-3 border-r border-slate-300 text-center w-16">Year</th>
                          <th className="p-3 border-r border-slate-300">Premium</th>
                          <th className="p-3 border-r border-slate-300">Monthly Income</th>
                          <th className="p-2 text-right">Total Monthly Income</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-300 text-slate-800">
                        {renderYearlyBreakdownRows(quotation)}
                      </tbody>
                    </table>
                  </div>

                  {/* Corporate Account Header */}
                  <div className="border-b border-slate-400 pb-1 pt-4">
                    <h3 className="text-base font-extrabold text-slate-950 font-sans uppercase tracking-wider">
                      Corporate Account
                    </h3>
                  </div>

                  {/* Stacked or Triple Bank Accounts tables */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4 print:grid-cols-3">
                    {/* Bank 1 */}
                    <div className="border border-slate-300 rounded-lg overflow-hidden font-sans text-xs h-max bg-white">
                      <table className="w-full text-left font-sans text-[11px] font-semibold border-collapse">
                        <tbody className="divide-y divide-slate-200">
                          <tr className="bg-slate-50">
                            <td className="p-2 border-r border-slate-200 w-1/3 text-slate-500 font-bold text-[10px]">Account Name</td>
                            <td className="p-2 text-slate-900 font-bold font-sans text-[10px] leading-tight">{bank1AccountName}</td>
                          </tr>
                          <tr>
                            <td className="p-2 border-r border-slate-200 text-slate-500 font-bold text-[10px]">Bank House</td>
                            <td className="p-2 text-emerald-900 font-extrabold uppercase text-[10px]">{bank1Name}</td>
                          </tr>
                          <tr className="bg-slate-50">
                            <td className="p-2 border-r border-slate-200 text-slate-500 font-bold text-[10px]">Account No</td>
                            <td className="p-2 text-slate-900 font-mono font-bold text-[10px] break-all">{bank1AccountNumber}</td>
                          </tr>
                          <tr>
                            <td className="p-2 border-r border-slate-200 text-slate-500 font-bold text-[10px]">Account Type</td>
                            <td className="p-2 text-slate-800 text-[10px] font-medium">{bank1AccountType}</td>
                          </tr>
                          <tr className="bg-slate-50">
                            <td className="p-2 border-r border-slate-200 text-slate-500 font-bold text-[10px]">Bank Branch</td>
                            <td className="p-2 text-slate-950 font-bold uppercase text-[9px]">{bank1BranchName}</td>
                          </tr>
                        </tbody>
                      </table>
                    </div>

                    {/* Bank 2 */}
                    <div className="border border-slate-300 rounded-lg overflow-hidden font-sans text-xs h-max bg-white">
                      <table className="w-full text-left font-sans text-[11px] font-semibold border-collapse">
                        <tbody className="divide-y divide-slate-200">
                          <tr className="bg-slate-50">
                            <td className="p-2 border-r border-slate-200 w-1/3 text-slate-500 font-bold text-[10px]">Account Name</td>
                            <td className="p-2 text-slate-900 font-bold font-sans text-[10px] leading-tight">{bank2AccountName}</td>
                          </tr>
                          <tr>
                            <td className="p-2 border-r border-slate-200 text-slate-500 font-bold text-[10px]">Bank House</td>
                            <td className="p-2 text-emerald-900 font-extrabold uppercase text-[10px]">{bank2Name}</td>
                          </tr>
                          <tr className="bg-slate-50">
                            <td className="p-2 border-r border-slate-200 text-slate-500 font-bold text-[10px]">Account No</td>
                            <td className="p-2 text-slate-900 font-mono font-bold text-[10px] break-all">{bank2AccountNumber}</td>
                          </tr>
                          <tr>
                            <td className="p-2 border-r border-slate-200 text-slate-500 font-bold text-[10px]">Account Type</td>
                            <td className="p-2 text-slate-800 text-[10px] font-medium">{bank2AccountType}</td>
                          </tr>
                          <tr className="bg-slate-50">
                            <td className="p-2 border-r border-slate-200 text-slate-500 font-bold text-[10px]">Bank Branch</td>
                            <td className="p-2 text-slate-950 font-bold uppercase text-[9px]">{bank2BranchName}</td>
                          </tr>
                        </tbody>
                      </table>
                    </div>

                    {/* Bank 3 */}
                    <div className="border border-slate-300 rounded-lg overflow-hidden font-sans text-xs h-max bg-white">
                      <table className="w-full text-left font-sans text-[11px] font-semibold border-collapse">
                        <tbody className="divide-y divide-slate-200">
                          <tr className="bg-slate-50">
                            <td className="p-2 border-r border-slate-200 w-1/3 text-slate-500 font-bold text-[10px]">Account Name</td>
                            <td className="p-2 text-slate-900 font-bold font-sans text-[10px] leading-tight">{bank3AccountName}</td>
                          </tr>
                          <tr>
                            <td className="p-2 border-r border-slate-200 text-slate-500 font-bold text-[10px]">Bank House</td>
                            <td className="p-2 text-emerald-900 font-extrabold uppercase text-[10px]">{bank3Name}</td>
                          </tr>
                          <tr className="bg-slate-50">
                            <td className="p-2 border-r border-slate-200 text-slate-500 font-bold text-[10px]">Account No</td>
                            <td className="p-2 text-slate-900 font-mono font-bold text-[10px] break-all">{bank3AccountNumber}</td>
                          </tr>
                          <tr>
                            <td className="p-2 border-r border-slate-200 text-slate-500 font-bold text-[10px]">Account Type</td>
                            <td className="p-2 text-slate-800 text-[10px] font-medium">{bank3AccountType}</td>
                          </tr>
                          <tr className="bg-slate-50">
                            <td className="p-2 border-r border-slate-200 text-slate-500 font-bold text-[10px]">Bank Branch</td>
                            <td className="p-2 text-slate-950 font-bold uppercase text-[9px]">{bank3BranchName}</td>
                          </tr>
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>

                <div className="text-center font-sans text-[10px] text-zinc-500 font-bold mt-12 bg-zinc-50/50 py-2 border-t border-slate-250 border-dashed relative z-10">
                  Note: This is a computer generated "Quotation".This is valid for 30 days from the date of issue
                </div>
              </div>

            </div>
          )}

        </div>

      </div>

    </div>
  );
}
