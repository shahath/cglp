import React, { useState, useMemo, useEffect } from 'react';
import { 
  Calculator, 
  FileSpreadsheet, 
  Printer, 
  TreeDeciduous, 
  TrendingUp, 
  Sparkles, 
  CheckCircle,
  HelpCircle,
  Calendar,
  Layers,
  ArrowRight,
  ShieldCheck,
  Award,
  DollarSign
} from 'lucide-react';
import CompanyLogo from './CompanyLogo';

interface PlanDefinition {
  id: string;
  name: string;
  minInvestment: number;
  durationMonths: number;
  description: string;
  sinhalaDesc: string;
}

const PLANS: PlanDefinition[] = [
  {
    id: 'elegance',
    name: 'Elegance Plan',
    minInvestment: 100000,
    durationMonths: 12,
    description: '40% Annual Payout, divided by 12 monthly. Initial capital returned at maturity.',
    sinhalaDesc: 'අවම දායකත්ව මුදල රු. 100,000/- කි. මාසිකව ලැබෙන පොලිය 40% වාර්ෂික අනුපාතයට ගණනය කර මාසිකව (12න් බෙදා) ගෙවනු ලබන අතර ගිවිසුම් කාලය අවසානයේ දායකත්ව මුදල සම්පූර්ණයෙන්ම නැවත ලබාදේ.'
  },
  {
    id: 'wisdom_plus',
    name: 'Wisdom Plus',
    minInvestment: 500000,
    durationMonths: 36,
    description: '3 Years plan. Yr 1: 40% interest. Yr 2-3: 40% interest + principal returned monthly over 24 months.',
    sinhalaDesc: 'අවම දායකත්ව මුදල රු. 500,000/- කි. වසර 3ක ගිවිසුමකි. පළමු වසරේ මාසිකව 40% පොලියක් ද, 2 සහ 3 වන වසර වලදී 40% පොලියට අමතරව මුල් දායකත්ව මුදල මාස 24න් බෙදා ලබාදෙනු ලැබේ.'
  },
  {
    id: 'golden_harvest',
    name: 'Golden Harvest Plan',
    minInvestment: 0, // No stated minimum but can be user choice, let's keep 200,000 default or prompt
    durationMonths: 60,
    description: '5 Years. 25% annual payout monthly, 55% annual special bonus accumulated and paid in full at maturity (55% * 5 = 275% total). Capital returned at maturity.',
    sinhalaDesc: 'වසර 5ක ආයෝජනයකි. වාර්ෂිකව 25%ක ප්‍රතිලාභයක් මාසිකව ගෙවන අතර, දායකත්ව මුදලට 55% බැගින් වසර 5ම ගණනය කර ලැබෙන මුළු එකතුව (55% * 5 = 275%) රුක් රෝපණ බෝනස් මුදලක් ලෙස වසර 5 අවසානයේ වෙනම ගෙවනු ලබයි. අවසානයේ දායකත්ව මුදලද ආපසු ලැබේ.'
  }
];

interface QuotationPlannerProps {
  onPrintQuotation?: (payload: any) => void;
}

export default function QuotationPlanner({ onPrintQuotation }: QuotationPlannerProps) {
  const [customerName, setCustomerName] = useState<string>('Kasun Perera');
  const [customerNic, setCustomerNic] = useState<string>('198923456789');
  const [customerPhone, setCustomerPhone] = useState<string>('0771234567');
  const [nameWithInitials, setNameWithInitials] = useState<string>('K. A. Kasun Perera');
  const [customerAddress, setCustomerAddress] = useState<string>('No. 45/2, Temple Road, Colombo 03');
  const [extentOfLand, setExtentOfLand] = useState<number>(20);
  const [guavaTrees, setGuavaTrees] = useState<number>(40);
  const [selectedPlanId, setSelectedPlanId] = useState<string>('elegance');
  const [investmentAmt, setInvestmentAmt] = useState<number>(500000);

  // Sync land and trees allocations based on investment amount changes
  useEffect(() => {
    // 500,000 LKR => 5 Perches and 20 Guava trees.
    // Proportional rate of 1 Perch & 4 Guava trees for every multiple of 100,000 LKR.
    const calculatedPerches = Math.max(0, Math.floor(investmentAmt / 100000));
    const calculatedTrees = calculatedPerches * 4;
    setExtentOfLand(calculatedPerches);
    setGuavaTrees(calculatedTrees);
  }, [investmentAmt]);

  const selectedPlan = useMemo(() => {
    return PLANS.find(p => p.id === selectedPlanId) || PLANS[0];
  }, [selectedPlanId]);

  // Adjust suggested default investment value based on chosen plan
  const handlePlanChange = (planId: string) => {
    setSelectedPlanId(planId);
    const targetPlan = PLANS.find(p => p.id === planId);
    if (targetPlan) {
      if (investmentAmt < targetPlan.minInvestment) {
        setInvestmentAmt(targetPlan.minInvestment);
      }
    }
  };

  const isAmtBelowMin = useMemo(() => {
    return investmentAmt < selectedPlan.minInvestment;
  }, [investmentAmt, selectedPlan]);

  // Calculation engine based on exact Sinhala rules specified
  const calculationSchedule = useMemo(() => {
    const amt = investmentAmt;
    const schedule: {
      month: number;
      interestPayout: number;
      capitalReturn: number;
      annualBonus: number;
      monthlyTotal: number;
      note: string;
    }[] = [];

    if (selectedPlanId === 'elegance') {
      // Elegance Plan Logic: 12 Months
      // 40% divided by 12 monthly:
      const monthlyInterest = (amt * 0.40) / 12;
      for (let m = 1; m <= 12; m++) {
        const isMaturity = m === 12;
        schedule.push({
          month: m,
          interestPayout: monthlyInterest,
          capitalReturn: isMaturity ? amt : 0,
          annualBonus: 0,
          monthlyTotal: monthlyInterest + (isMaturity ? amt : 0),
          note: isMaturity ? 'Maturity Capital Refunded' : 'Organic Harvest Yield'
        });
      }
    } else if (selectedPlanId === 'wisdom_plus') {
      // Wisdom Plus Logic: 3 Years (36 Months)
      // Year 1 (m1 to m12): 40% / 12
      // Year 2 & 3 (m13 to m36): (40% / 12) + (Investment / 24)
      const monthlyInterestY = (amt * 0.40) / 12;
      const capitalReturnY23 = amt / 24;

      for (let m = 1; m <= 36; m++) {
        if (m <= 12) {
          schedule.push({
            month: m,
            interestPayout: monthlyInterestY,
            capitalReturn: 0,
            annualBonus: 0,
            monthlyTotal: monthlyInterestY,
            note: 'Year 1: 40% Interest Yield'
          });
        } else {
          schedule.push({
            month: m,
            interestPayout: monthlyInterestY,
            capitalReturn: capitalReturnY23,
            annualBonus: 0,
            monthlyTotal: monthlyInterestY + capitalReturnY23,
            note: 'Year 2/3: Yield + Capital Return (1/24)'
          });
        }
      }
    } else if (selectedPlanId === 'golden_harvest') {
      // Golden Harvest Plan Logic: 5 Years (60 Months)
      // 25% annual paid monthly = (amt * 0.25) / 12
      // Special bonus of 55% per year is accumulated over 5 years (55% * 5 = 275% total) and paid in full at maturity (Month 60)
      // Cumulative capital returned at Month 60
      const monthlyInterest = (amt * 0.25) / 12;
      const accumulatedBonusAmt = amt * 0.55 * 5;

      for (let m = 1; m <= 60; m++) {
        const isMaturity = m === 60;
        schedule.push({
          month: m,
          interestPayout: monthlyInterest,
          capitalReturn: isMaturity ? amt : 0,
          annualBonus: isMaturity ? accumulatedBonusAmt : 0,
          monthlyTotal: monthlyInterest + (isMaturity ? accumulatedBonusAmt : 0) + (isMaturity ? amt : 0),
          note: isMaturity 
            ? 'Maturity + Capital Back + Cumulative 5-Year Bonus (275%)' 
            : 'Monthly 25% Yield payout'
        });
      }
    }

    return schedule;
  }, [selectedPlanId, investmentAmt]);

  // Aggregate stats
  const totals = useMemo(() => {
    let interest = 0;
    let capital = 0;
    let bonuses = 0;
    calculationSchedule.forEach(item => {
      interest += item.interestPayout;
      capital += item.capitalReturn;
      bonuses += item.annualBonus;
    });

    const totalReceipts = interest + capital + bonuses;
    const netProfit = totalReceipts - investmentAmt;
    const roiPercentage = (netProfit / investmentAmt) * 100;

    return {
      totalInterest: interest,
      totalCapitalReturned: capital,
      totalBonuses: bonuses,
      totalPayouts: totalReceipts,
      netProfit,
      roiPercentage
    };
  }, [calculationSchedule, investmentAmt]);

  const formatLKR = (amount: number) => {
    return new Intl.NumberFormat('en-LK', {
      style: 'currency',
      currency: 'LKR',
      minimumFractionDigits: 2,
    }).format(amount).replace('LKR', 'Rs.');
  };

  const groupedPeriods = useMemo(() => {
    const amt = investmentAmt;
    if (selectedPlanId === 'elegance') {
      const monthlyInterest = (amt * 0.40) / 12;
      return [
        {
          title: 'Monthly Interest Yield (Months 1 - 12)',
          calculation: `${formatLKR(monthlyInterest)} × 12 Months`,
          category: 'Harvest Interest (40%)',
          total: monthlyInterest * 12,
          note: 'Distributed Monthly'
        },
        {
          title: 'Initial Capital Refund (End of Month 12)',
          calculation: `${formatLKR(amt)} × 1`,
          category: 'Capital Refund',
          total: amt,
          note: 'Maturity Capital Return'
        }
      ];
    } else if (selectedPlanId === 'wisdom_plus') {
      const monthlyInterest = (amt * 0.40) / 12;
      const capitalReturnY23 = amt / 24;
      return [
        {
          title: 'Year 1 Monthly Yield (Months 1 - 12)',
          calculation: `${formatLKR(monthlyInterest)} × 12 Months`,
          category: 'Harvest Interest (40%)',
          total: monthlyInterest * 12,
          note: 'Year 1 Payout Structure'
        },
        {
          title: 'Year 2 & 3 Combined Monthly Return (Months 13 - 36)',
          calculation: `(${formatLKR(monthlyInterest)} + ${formatLKR(capitalReturnY23)}) × 24 Months`,
          category: 'Yield & Capital Return',
          total: (monthlyInterest + capitalReturnY23) * 24,
          note: 'Includes 1/24th Capital Installment'
        }
      ];
    } else { // golden_harvest
      const monthlyInterest = (amt * 0.25) / 12;
      const totalBonus = amt * 0.55 * 5;
      return [
        {
          title: 'Monthly Yield (Months 1 - 60)',
          calculation: `${formatLKR(monthlyInterest)} × 60 Months`,
          category: 'Harvest Interest (25%)',
          total: monthlyInterest * 60,
          note: 'Distributed Monthly'
        },
        {
          title: 'Cumulative 5-Year Special Agricultural Bonus',
          calculation: `${formatLKR(amt * 0.55)} × 5 Years`,
          category: 'Timber/Wood Surtax Bonus',
          total: totalBonus,
          note: 'Paid in Full at Maturity (Month 60)'
        },
        {
          title: 'Initial Capital Refund (End of Month 60)',
          calculation: `${formatLKR(amt)} × 1`,
          category: 'Capital Refund',
          total: amt,
          note: 'Maturity Capital Return'
        }
      ];
    }
  }, [selectedPlanId, investmentAmt]);

  // CSV Generator for Excel Export
  const handleExportCSV = () => {
    const csvContent: string[] = [];
    
    // Title & Metadata
    csvContent.push('CEYLON GREEN LIFE PLANTATION (PVT) LTD');
    csvContent.push(`Official Investment Quotation Plan,Report Date: ${new Date().toISOString().substring(0, 10)}`);
    csvContent.push('');
    
    // Customer info
    csvContent.push('CUSTOMER DETAILS');
    csvContent.push(`Name,"${customerName}"`);
    csvContent.push(`NIC Number,"${customerNic}"`);
    csvContent.push(`Phone,"${customerPhone}"`);
    csvContent.push('');
    
    // Plan info
    csvContent.push('PLAN CONFIGURATION');
    csvContent.push(`Active Plan,"${selectedPlan.name}"`);
    csvContent.push(`Principal Investment Amount,${investmentAmt}`);
    csvContent.push(`Agreement Duration,${selectedPlan.durationMonths} Months`);
    csvContent.push('');
    
    // Financial Summaries
    csvContent.push('FINANCIAL PROJECTION SUMMARY');
    csvContent.push(`Total Interest Yields (LKR),${totals.totalInterest}`);
    csvContent.push(`Special Surtax Bonuses (LKR),${totals.totalBonuses}`);
    csvContent.push(`Principal Returned (LKR),${totals.totalCapitalReturned}`);
    csvContent.push(`Grand Total Receipts (LKR),${totals.totalPayouts}`);
    csvContent.push(`Net Investment Profit (LKR),${totals.netProfit}`);
    csvContent.push(`Net ROI,${totals.roiPercentage.toFixed(2)}%`);
    csvContent.push('');
    
    // Schedule breakdown table
    csvContent.push('SUMMARIZED YIELD AND CASH BACK PROJECTION');
    csvContent.push('Target Period / Milestone,Multiplier Formulation,Yield Category,Accumulated Amount (LKR),Status / Stage Note');
    
    groupedPeriods.forEach(row => {
      csvContent.push(`"${row.title}","${row.calculation}","${row.category}",${row.total.toFixed(2)},"${row.note}"`);
    });

    const csvBlob = new Blob([csvContent.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(csvBlob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `Ceylon_Quotation_${customerName.replace(/\s+/g, '_')}_${selectedPlanId}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Trigger print overlay specifically for the quotation paper
  const handlePrintQuotation = () => {
    if (onPrintQuotation) {
      const qNo = `QT-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
      const qDate = new Date().toLocaleDateString('en-GB', { day: '2-digit', month: '2-digit', year: 'numeric' });
      onPrintQuotation({
        quotationNo: qNo,
        quotationDate: qDate,
        customerName,
        nameWithInitials,
        customerAddress,
        customerNic,
        customerPhone,
        investmentAmt,
        extentOfLand,
        guavaTrees,
        selectedPlan,
        selectedPlanId,
        payingTerm: 'Single Premium / Lumpsum',
        paymentMode: 'Bank Transfer / Deposit',
        security: 'Company Invoice and Land Deed Legal Agreement',
        totals
      });
    } else {
      window.print();
    }
  };

  return (
    <div id="quotation-tab" className="space-y-6">
      
      {/* Visual Header Banner */}
      <div className="relative rounded-[2rem] overflow-hidden bg-gradient-to-br from-zinc-950 via-emerald-950/20 to-emerald-900/40 p-6 md:p-8 text-white shadow-2xl border border-[#0d3c17]/50">
        <div className="absolute right-0 top-0 bottom-0 opacity-[0.14] pointer-events-none flex items-center pr-8 select-none">
          <CompanyLogo variant="emblem" size="xl" className="w-56 h-56 md:w-72 md:h-72 animate-pulse" isDarkBackground={true} />
        </div>
        <div className="relative z-10 max-w-2xl">
          <span className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-[10px] font-bold uppercase tracking-widest px-3 py-1 rounded-full">
            Plan Calculator & Yield Quotations
          </span>
          <h1 className="text-2xl md:text-3xl font-bold font-sans mt-3 tracking-tight">
            Premium <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-emerald-200">Yield Planner Engine</span>
          </h1>
          <p className="text-zinc-400 text-xs md:text-sm mt-3 leading-relaxed">
            Generate and export custom quotations for soil plantation allocations. Dynamic real-time calculation yields for Elegance, Wisdom Plus, and Golden Harvest structures.
          </p>
        </div>
      </div>

      {/* Bento Layout config grids */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Lefthand Setup Panel - Col Span 5 */}
        <div className="lg:col-span-5 bg-zinc-900 border border-zinc-800 rounded-[2rem] p-6 md:p-8 flex flex-col justify-between shadow-2xl space-y-6">
          <div className="space-y-5">
            <div className="flex items-center gap-2 pb-4 border-b border-zinc-800/50">
              <Sparkles className="text-emerald-400" size={18} />
              <h3 className="font-bold text-white text-sm uppercase tracking-wider font-sans">1. Quotation Configuration</h3>
            </div>

            {/* Customer Inputs */}
            <div className="grid grid-cols-1 gap-4">
              <div>
                <label className="text-[10px] text-zinc-500 font-bold uppercase tracking-wider block mb-1">Proposed Investor Name</label>
                <input 
                  type="text" 
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  className="w-full text-xs px-3 py-2 bg-zinc-950 border border-zinc-800 rounded-xl text-white font-medium focus:border-zinc-700 outline-none"
                  placeholder="e.g. Kasun Prasanna"
                />
              </div>

              <div>
                <label className="text-[10px] text-zinc-500 font-bold uppercase tracking-wider block mb-1">Name With Initials (as in NIC / Agreement)</label>
                <input 
                  type="text" 
                  value={nameWithInitials}
                  onChange={(e) => setNameWithInitials(e.target.value)}
                  className="w-full text-xs px-3 py-2 bg-zinc-950 border border-zinc-800 rounded-xl text-white font-medium focus:border-zinc-700 outline-none"
                  placeholder="e.g. K. A. Kasun Perera"
                />
              </div>

              <div>
                <label className="text-[10px] text-zinc-500 font-bold uppercase tracking-wider block mb-1">Investor Residential Address</label>
                <input 
                  type="text" 
                  value={customerAddress}
                  onChange={(e) => setCustomerAddress(e.target.value)}
                  className="w-full text-xs px-3 py-2 bg-zinc-950 border border-zinc-800 rounded-xl text-white font-medium focus:border-zinc-700 outline-none"
                  placeholder="e.g. No. 45/2, Temple Road, Colombo 03"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[10px] text-zinc-500 font-bold uppercase tracking-wider block mb-1">NIC Identity Code</label>
                  <input 
                    type="text" 
                    value={customerNic}
                    onChange={(e) => setCustomerNic(e.target.value)}
                    className="w-full text-xs px-3 py-2 bg-zinc-950 border border-zinc-800 rounded-xl text-white font-mono focus:border-zinc-700 outline-none"
                    placeholder="e.g. 199312004211"
                  />
                </div>
                <div>
                  <label className="text-[10px] text-zinc-500 font-bold uppercase tracking-wider block mb-1">Contact Phone</label>
                  <input 
                    type="text" 
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    className="w-full text-xs px-3 py-2 bg-zinc-950 border border-zinc-800 rounded-xl text-white font-mono focus:border-zinc-700 outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 pb-1">
                <div>
                  <div className="flex justify-between items-center mb-1">
                    <label className="text-[10px] text-zinc-500 font-bold uppercase tracking-wider block">Extent of Land</label>
                    <span className="text-[8px] bg-emerald-500/10 text-emerald-400 px-1.5 py-0.5 rounded-md font-bold uppercase">Auto</span>
                  </div>
                  <div className="relative">
                    <input 
                      type="text" 
                      value={`${extentOfLand} Perch`}
                      readOnly
                      className="w-full text-xs px-3 py-2 bg-zinc-950/60 border border-zinc-800 rounded-xl text-emerald-400 font-bold font-mono focus:border-zinc-700 outline-none cursor-not-allowed"
                    />
                  </div>
                </div>
                <div>
                  <div className="flex justify-between items-center mb-1">
                    <label className="text-[10px] text-zinc-500 font-bold uppercase tracking-wider block">Guava Trees</label>
                    <span className="text-[8px] bg-emerald-500/10 text-emerald-400 px-1.5 py-0.5 rounded-md font-bold uppercase">Auto</span>
                  </div>
                  <div className="relative">
                    <input 
                      type="text" 
                      value={`${guavaTrees} Trees`}
                      readOnly
                      className="w-full text-xs px-3 py-2 bg-zinc-950/60 border border-zinc-800 rounded-xl text-emerald-400 font-bold font-mono focus:border-zinc-700 outline-none cursor-not-allowed"
                    />
                  </div>
                </div>
              </div>
              <p className="text-[9px] text-[#059669] font-medium leading-normal bg-[#059669]/5 p-2.5 rounded-xl border border-[#059669]/10 mt-1">
                📌 <strong>Land & Crop Formulation:</strong> Rs. 500,000 gives 5 Perches and 20 Guava Trees. Automatically increments by 1 Perch and 4 Guava Trees for every Rs. 100,000 change.
              </p>
            </div>

            {/* Select Plan Button Stack */}
            <div className="space-y-2">
              <label className="text-[10px] text-zinc-500 font-bold uppercase tracking-wider block">Choose Plantation Yield Plan</label>
              <div className="grid grid-cols-1 gap-2.5">
                {PLANS.map((p) => {
                  const isCur = p.id === selectedPlanId;
                  return (
                    <button
                      key={p.id}
                      onClick={() => handlePlanChange(p.id)}
                      className={`text-left p-4 rounded-2xl border transition-all flex flex-col justify-start relative overflow-hidden cursor-pointer ${
                        isCur 
                          ? 'bg-zinc-950 border-emerald-500 shadow-md ring-1 ring-emerald-500/20' 
                          : 'bg-zinc-950 border-zinc-850 hover:border-zinc-800 hover:bg-zinc-950/70'
                      }`}
                    >
                      <div className="flex justify-between items-center w-full">
                        <span className={`text-xs font-bold ${isCur ? 'text-emerald-400' : 'text-zinc-300'}`}>{p.name}</span>
                        <span className="text-[10px] font-mono font-bold text-zinc-500 bg-zinc-900 border border-zinc-800 px-2 py-0.5 rounded-full">
                          {p.durationMonths} Months
                        </span>
                      </div>
                      <p className="text-[10px] text-zinc-500 mt-1.5 leading-relaxed line-clamp-1">{p.description}</p>
                      
                      {/* Active tag indicator */}
                      {isCur && (
                        <div className="absolute right-0 bottom-0 w-8 h-8 flex items-end justify-end p-1">
                          <CheckCircle className="text-emerald-400" size={14} />
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Investment Input */}
            <div className="space-y-1">
              <div className="flex justify-between items-center">
                <label className="text-[10px] text-zinc-500 font-bold uppercase tracking-wider">Acquisition Amount (LKR)</label>
                <span className="text-[9px] font-mono text-zinc-500">Min: {formatLKR(selectedPlan.minInvestment)}</span>
              </div>
              
              <div className="relative">
                <input 
                  type="number" 
                  step="50000"
                  value={investmentAmt}
                  onChange={(e) => setInvestmentAmt(Number(e.target.value))}
                  className="w-full text-sm font-mono font-bold px-4 py-2.5 bg-zinc-950 border border-emerald-950 rounded-xl text-white focus:border-emerald-700 outline-none"
                />
                <span className="absolute right-3 top-3 text-[10px] font-bold text-emerald-400 font-mono">LKR</span>
              </div>

              {isAmtBelowMin && (
                <div className="p-2.5 bg-red-500/10 border border-red-500/20 text-red-400 text-[10px] rounded-lg mt-2 font-mono flex items-center gap-1.5 animate-pulse">
                  <span>⚠️ Minimum required for this plan is {formatLKR(selectedPlan.minInvestment)}</span>
                </div>
              )}
            </div>
            
            {/* Sinhala Info Box */}
            <div className="p-4 bg-emerald-950/20 border border-emerald-900/30 rounded-2xl text-[11px] leading-relaxed text-zinc-400 hover:text-zinc-300 transition-colors">
              <p className="font-semibold text-emerald-400 mb-1 font-sans flex items-center gap-1">
                <ShieldCheck size={12} className="shrink-0" />
                වෙළඳපොල ප්‍රතිලාභ සහ රීති:
              </p>
              <p className="font-serif italic">{selectedPlan.sinhalaDesc}</p>
            </div>

          </div>

          {/* Action Export Row */}
          <div className="pt-4 border-t border-zinc-800/50 flex flex-col sm:flex-row gap-2.5">
            <button
              id="export-pdf-quote"
              onClick={handlePrintQuotation}
              className="flex-1 px-4 py-2.5 btn-premium-green text-white font-bold text-xs rounded-xl flex items-center justify-center gap-2 cursor-pointer transition-all"
            >
              <Printer size={14} />
              Print & Save PDF Proposal
            </button>
            <button
              id="export-excel-quote"
              onClick={handleExportCSV}
              className="flex-1 px-4 py-2.5 bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-300 font-semibold text-xs rounded-xl flex items-center justify-center gap-2 cursor-pointer transition-all"
            >
              <FileSpreadsheet size={14} className="text-[#0da12c]" />
              Export to Excel
            </button>
          </div>
        </div>

        {/* Righthand Yield Summary & Visual Timeline Grid - Col Span 7 */}
        <div className="lg:col-span-7 space-y-6">
          
          {/* Bento Financial Scoreboard Banner */}
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            
            {/* Principal Box */}
            <div className="bg-zinc-900 border border-zinc-850 p-5 rounded-3xl shadow-xl flex flex-col justify-between">
              <span className="text-[10px] text-zinc-500 font-bold uppercase tracking-wider font-mono">Investment Base</span>
              <div className="mt-2">
                <span className="text-xl font-bold text-white font-mono">{formatLKR(investmentAmt)}</span>
                <span className="text-[10px] text-emerald-400 block font-mono mt-0.5">Capital Locked</span>
              </div>
            </div>

            {/* Total Interest Yield */}
            <div className="bg-zinc-900 border border-zinc-850 p-5 rounded-3xl shadow-xl flex flex-col justify-between">
              <span className="text-[10px] text-zinc-500 font-bold uppercase tracking-wider font-mono">Total Interest Yield</span>
              <div className="mt-2">
                <span className="text-xl font-bold text-emerald-400 font-mono">+{formatLKR(totals.totalInterest + totals.totalBonuses)}</span>
                <span className="text-[10px] text-zinc-500 block font-mono mt-0.5">Incl. Surtax Bonuses</span>
              </div>
            </div>

            {/* Combined Receipts */}
            <div className="bg-zinc-900 border border-zinc-850 p-5 rounded-3xl shadow-xl col-span-2 md:col-span-1 flex flex-col justify-between">
              <span className="text-[10px] text-indigo-400 font-bold uppercase tracking-wider font-mono">Est. Return (ROI)</span>
              <div className="mt-2">
                <span className="text-xl font-bold text-indigo-400 font-mono">{totals.roiPercentage.toFixed(1)}%</span>
                <span className="text-[10px] text-zinc-400 block font-mono mt-0.5">LKR {totals.totalPayouts.toLocaleString('en-LK', { maximumFractionDigits: 0 })} Total</span>
              </div>
            </div>

          </div>

          {/* Interactive Yield projection timeline SVG graph */}
          <div className="bg-zinc-900 border border-zinc-800 rounded-[2rem] p-6 md:p-8 shadow-2xl flex flex-col justify-between">
            <div className="flex justify-between items-center mb-4">
              <div>
                <h3 className="font-bold text-white font-sans text-xs uppercase tracking-wider">Dynamic Accumulation Timeline</h3>
                <p className="text-[11px] text-zinc-500">Cumulative estimated returns timeline over the agreement period</p>
              </div>
              <span className="text-[10px] font-mono text-zinc-400 bg-zinc-950 border border-zinc-800 px-3 py-1 rounded-xl">
                Cumulative ROI Projection
              </span>
            </div>

            {/* Interactive SVG Render chart representing payouts escalation */}
            <div className="h-44 w-full bg-zinc-950 rounded-2xl border border-zinc-850 p-3 flex items-end relative overflow-hidden">
              <div className="absolute inset-x-0 bottom-4 top-4 flex flex-col justify-between pointer-events-none px-4 text-[9px] text-zinc-700 font-mono">
                <div className="w-full border-t border-zinc-900" />
                <div className="w-full border-t border-zinc-900" />
                <div className="w-full border-t border-zinc-900" />
              </div>
              
              <div className="flex-1 flex items-end justify-between gap-1.5 h-full pt-4 z-10">
                {calculationSchedule.filter((_, i) => {
                  // Decimate array representation if duration is long to avoid overflow visual issues
                  if (selectedPlanId === 'golden_harvest') return i % 2 === 0; // Filter to show 30 months
                  return true;
                }).map((row, idx, filtered) => {
                  const maxTotal = Math.max(...calculationSchedule.map(r => r.monthlyTotal));
                  const heightPercentage = maxTotal > 0 ? (row.monthlyTotal / maxTotal) * 85 : 5;
                  
                  return (
                    <div key={idx} className="flex-1 h-full flex flex-col justify-end items-center group relative cursor-pointer">
                      
                      {/* Tooltip */}
                      <div className="opacity-0 group-hover:opacity-100 absolute bottom-full mb-1.5 bg-zinc-950 border border-zinc-800 p-2 rounded-xl text-[9px] text-zinc-300 pointer-events-none z-50 whitespace-nowrap shadow-xl font-mono">
                        Mo {row.month}: {formatLKR(row.monthlyTotal)}
                        {row.annualBonus > 0 && <span className="text-amber-400 block">+Bonus Yield</span>}
                      </div>

                      {/* Bar components */}
                      <div className="w-full rounded-t-md transition-all relative flex flex-col justify-end" style={{ height: `${Math.max(heightPercentage, 8)}%` }}>
                        
                        {/* Capital refund highlight */}
                        {row.capitalReturn > 0 && (
                          <div className="absolute inset-x-0 top-0 bottom-0 bg-gradient-to-t from-indigo-600 to-indigo-400 rounded-t-sm opacity-40" />
                        )}
                        {/* Yield distribution bar */}
                        <div className={`w-full h-full rounded-t-md transition-all ${
                          row.annualBonus > 0 
                            ? 'bg-gradient-to-t from-amber-600 to-yellow-400 group-hover:from-yellow-400 group-hover:to-yellow-300' 
                            : 'bg-gradient-to-t from-[#014713] to-[#0da12c] group-hover:from-[#0da12c] group-hover:to-[#10b981]'
                        }`} />
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Chart Legend indicators */}
              <div className="absolute right-4 bottom-4 flex gap-3 text-[9px] font-mono bg-zinc-950/80 backdrop-blur-sm p-1.5 rounded-lg border border-zinc-900">
                <span className="flex items-center gap-1"><span className="w-2 h-2 rounded bg-emerald-500" /> Yield Payout</span>
                {selectedPlanId === 'golden_harvest' && <span className="flex items-center gap-1"><span className="w-2 h-2 rounded bg-amber-500" /> Cumulative 5-Yr Bonus</span>}
                <span className="flex items-center gap-1"><span className="w-2 h-2 rounded bg-indigo-500" /> Capital Return</span>
              </div>
            </div>
            
            {/* Legend guide text */}
            <p className="text-[10px] text-zinc-500 font-mono mt-2 text-center">
              Timeline represents monthly cashflows. {selectedPlanId === 'golden_harvest' ? 'Maturity (Month 60) includes cumulative 5-year bonus payouts and initial capital refund.' : ''}
            </p>

          </div>

          {/* Tab Schedule Table */}
          <div className="bg-zinc-900 border border-zinc-800 rounded-[2rem] p-6 md:p-8 shadow-2xl flex flex-col">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 pb-4 border-b border-zinc-800/50 mb-4">
              <div>
                <h3 className="font-bold text-white font-sans text-xs uppercase tracking-wider">2. Expected Cashflow Ledger</h3>
                <p className="text-[11px] text-zinc-500">Summarized formulation breakdowns instead of month-by-month lists</p>
              </div>
              <div className="px-2.5 py-0.5 rounded-full border border-emerald-500/10 bg-emerald-500/5 text-[10px] text-emerald-400 font-semibold font-mono">
                {selectedPlan.durationMonths} Months Expected Ledger
              </div>
            </div>

            <div className="max-h-76 overflow-y-auto pr-1 border border-zinc-850 rounded-2xl overflow-hidden bg-zinc-950">
              <table className="w-full text-left text-xs font-sans">
                <thead>
                  <tr className="bg-zinc-900 text-zinc-400 font-semibold border-b border-zinc-800">
                    <th className="p-3">Period / Stage</th>
                    <th className="p-3">Calculation Formulation</th>
                    <th className="p-3">Yield Category</th>
                    <th className="p-3 text-right">Accumulated Return (LKR)</th>
                    <th className="p-3 pl-4 hidden sm:table-cell">Notes</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-900">
                  {groupedPeriods.map((row, i) => (
                    <tr key={i} className="hover:bg-zinc-900/30 font-medium text-zinc-300">
                      <td className="p-3 font-semibold text-white">{row.title}</td>
                      <td className="p-3 font-mono text-emerald-400 font-bold">{row.calculation}</td>
                      <td className="p-3 text-zinc-400 text-[11px]">{row.category}</td>
                      <td className="p-3 text-right font-mono text-white font-bold">{formatLKR(row.total)}</td>
                      <td className="p-3 pl-4 text-[10px] text-zinc-500 hidden sm:table-cell">
                        {row.note}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

          </div>

        </div>

      </div>

      {/* Hidden printable A4 Quotation layout generated in background */}
      <div className="hidden print:block print:bg-white print:text-slate-900 print:p-8 space-y-6 font-serif max-w-[800px] mx-auto absolute top-0 left-0 w-full" id="print-quotation-section">
        
        {/* Certificate letterhead */}
        <div className="border-b-4 border-[#014713] pb-4 text-center flex flex-col items-center">
          <CompanyLogo size="lg" isDarkBackground={false} className="mx-auto" />
          <p className="text-[10px] uppercase font-sans tracking-widest text-[#0da12c] font-black mt-2">
            Plantation Investment Rules & Yield Quotations • Sri Lanka
          </p>
          <div className="text-[10px] text-slate-500 font-mono mt-2">
            No: 428, Colombo - Negombo Road, Seeduwa, Sri Lanka • Accounts Inquiry: info@ceylongreenlifeplantation.com
          </div>
        </div>

        {/* Headline */}
        <div className="text-center space-y-1">
          <h1 className="text-xl font-bold uppercase font-sans tracking-tight text-emerald-950">Agricultural Lands Allocation Yield Quotation</h1>
          <p className="text-xs italic text-slate-400 font-sans">Document issued under standard local IndexedDB ledger validation systems</p>
        </div>

        {/* Customer & Agreement Data */}
        <div className="grid grid-cols-2 gap-8 border-y border-slate-200 py-4 font-sans text-xs">
          <div>
            <span className="text-[9px] font-bold text-slate-400 uppercase font-mono block">PARTICIPATING INVESTOR</span>
            <div className="font-bold text-slate-950 text-sm mt-0.5">{customerName}</div>
            <div className="text-slate-500 mt-1 font-mono">
              NIC Identity: {customerNic} <br />
              Mobile: {customerPhone}
            </div>
            <div className="text-[9px] text-slate-400 mt-2 italic">Agreement Code Reference: CQG-{customerNic.substring(0,6)}-{selectedPlanId.toUpperCase()}</div>
          </div>

          <div>
            <span className="text-[9px] font-bold text-slate-400 uppercase font-mono block">YIELD ALLOCATION DATA</span>
            <div className="font-semibold text-slate-800 text-sm mt-0.5">{selectedPlan.name}</div>
            <div className="text-slate-500 mt-1 font-mono">
              Duration Period: {selectedPlan.durationMonths} Months <br />
              Primary Investment: {formatLKR(investmentAmt)} <br />
              Quotation Date: {new Date().toISOString().substring(0, 10)}
            </div>
          </div>
        </div>

        {/* Brief description */}
        <div className="p-4 bg-emerald-50 rounded-xl border border-emerald-100 font-sans">
          <span className="text-[9px] uppercase font-bold text-emerald-900 tracking-wider">Plan Yield Charter Framework (Sinhala)</span>
          <p className="text-xs italic text-slate-800 leading-relaxed mt-1 font-serif">{selectedPlan.sinhalaDesc}</p>
        </div>

        {/* Financial projections summery table */}
        <div className="font-sans">
          <span className="text-[9px] font-bold text-slate-400 uppercase font-mono block mb-2">QUOTATION PROJECTION SUMMERY</span>
          <table className="w-full text-left text-xs border border-slate-200 rounded-lg overflow-hidden">
            <thead className="bg-slate-50 font-mono text-[10px] text-slate-500 border-b border-slate-200">
              <tr>
                <th className="p-3">Yield Source</th>
                <th className="p-3 text-right">Calculation Rule</th>
                <th className="p-3 text-right">Est. Total Yield (LKR)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium">
              <tr>
                <td className="p-3">Monthly Harvest Interest Yields</td>
                <td className="p-3 text-right font-mono">
                  {selectedPlanId === 'elegance' ? '40% Annually / 12 months' : selectedPlanId === 'wisdom_plus' ? '40% Annually over 36 months' : '25% Annually over 60 months'}
                </td>
                <td className="p-3 text-right font-mono text-slate-900">{formatLKR(totals.totalInterest)}</td>
              </tr>
              {totals.totalBonuses > 0 && (
                <tr>
                  <td className="p-3 text-emerald-900">Cumulative 5-Year Special Agricultural Bonus</td>
                  <td className="p-3 text-right font-mono">55% of principal annually * 5 years (Accumulated)</td>
                  <td className="p-3 text-right font-mono text-emerald-800">+{formatLKR(totals.totalBonuses)}</td>
                </tr>
              )}
              <tr>
                <td className="p-3">Initial Agriculture land Capital Refund</td>
                <td className="p-3 text-right font-mono">Returned in full</td>
                <td className="p-3 text-right font-mono text-slate-900">{formatLKR(totals.totalCapitalReturned)}</td>
              </tr>
              <tr className="bg-slate-50 font-bold border-t border-slate-200">
                <td className="p-3 font-sans uppercase">GRAND ESTIMATED CASH-BACK:</td>
                <td className="p-3 text-right font-mono uppercase text-[10px] text-slate-500">ROI: {totals.roiPercentage.toFixed(1)}%</td>
                <td className="p-3 text-right font-mono text-emerald-800 text-sm">{formatLKR(totals.totalPayouts)}</td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* Agreement Sign-offs stamps */}
        <div className="grid grid-cols-2 gap-8 pt-12 border-t border-dashed border-slate-200 font-sans text-center">
          <div className="space-y-1 relative">
            <div className="absolute top-[-25px] left-1/2 transform -translate-x-1/2 rotate-[12deg] opacity-[0.20] pointer-events-none">
              <CompanyLogo variant="emblem" size="md" isDarkBackground={false} />
            </div>
            <div className="h-10 flex items-end justify-center text-xs italic text-slate-400">
              Ceylon Green Life Executive Stamp
            </div>
            <div className="border-t border-slate-300 w-3/4 mx-auto" />
            <p className="text-[9px] font-bold text-slate-500 uppercase font-mono">Authorized Booking Officer</p>
            <p className="text-[8px] text-slate-400">Plantation IMS Corporate desk</p>
          </div>

          <div className="space-y-1 relative">
            <div className="absolute top-[-30px] left-1/2 transform -translate-x-1/2 border-2 border-red-500 text-red-500 text-[10px] font-bold px-3 py-1 rotate-[-6deg] opacity-65 uppercase tracking-widest font-mono">
              ★ APPROVED PROJECTION ★
            </div>
            <div className="h-10 flex items-end justify-center text-xs font-mono text-slate-400 font-bold">
              [System Verified Clearance]
            </div>
            <div className="border-t border-slate-300 w-3/4 mx-auto" />
            <p className="text-[9px] font-bold text-slate-500 uppercase font-mono">System Auditor Clearance</p>
            <p className="text-[8px] text-slate-400">IndexedDB Local Treasury</p>
          </div>
        </div>

        <p className="text-[9px] font-mono text-slate-400 text-center leading-relaxed">
          Disclaimer: This quotation provides estimated plantation crop and wood yields on Sri Lanka properties. Yield distributions are governed by the Plantation Asset Charter. Backed by Dexie.js core ledger calculations.
        </p>

      </div>

    </div>
  );
}
