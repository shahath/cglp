import React, { useRef, useState } from 'react';
import type { Employee, Investor, Investment, Commission } from '../types';
import * as XLSX from 'xlsx';
import { 
  FileSpreadsheet, 
  Download, 
  Upload, 
  Database, 
  CheckCircle, 
  AlertTriangle, 
  Trash2,
  ListRestart
} from 'lucide-react';

interface BackupCenterProps {
  employees: Employee[];
  investors: Investor[];
  investments: Investment[];
  commissions: Commission[];
  onRestoreDatabase: (data: {
    employees: Employee[];
    investors: Investor[];
    investments: Investment[];
    commissions: Commission[];
  }) => Promise<void>;
  onResetToDefaults: () => Promise<void>;
  onClearAll: () => Promise<void>;
}

export default function BackupCenter({
  employees,
  investors,
  investments,
  commissions,
  onRestoreDatabase,
  onResetToDefaults,
  onClearAll,
}: BackupCenterProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [importStatus, setImportStatus] = useState<{ success?: boolean; msg?: string } | null>(null);
  const [isHovered, setIsHovered] = useState(false);

  // Exporters using SheetJS
  const handleExportTable = (type: 'employees' | 'investors' | 'investments' | 'commissions') => {
    let rawData: any[] = [];
    let filename = '';

    if (type === 'employees') {
      rawData = employees.map(e => ({
        'Employee ID': e.employeeId,
        'Full Name': e.name,
        'Designation Rank': e.designation,
        'Reports To Code': e.reportingTo,
        'Branch Location': e.branch,
        'Contact Phone': e.phone || '',
        'Contact Email': e.email || '',
        'Status Flag': e.status,
      }));
      filename = 'CeylonGreenLife_Employees_Directory';
    } else if (type === 'investors') {
      rawData = investors.map(i => ({
        'Investor ID': i.investorId,
        'NIC Identity': i.nic,
        'Client Name': i.name,
        'Phone Number': i.phone,
        'Email Address': i.email || '',
        'Residential Address': i.address || '',
      }));
      filename = 'CeylonGreenLife_Investors_Registry';
    } else if (type === 'investments') {
      rawData = investments.map(i => ({
        'plot Agreement ID': i.investmentId,
        'Investor Code': i.investorId,
        'Booking Agent ID': i.agentId,
        'Physical Land plot Details': i.plotDetails,
        'Investment Amount LKR': i.investmentAmount,
        'Duration Months': i.durationMonths,
        'Installment Term': i.installmentType,
        'Signature Date': i.date,
        'Contract Status': i.status,
      }));
      filename = 'CeylonGreenLife_Investment_Contracts';
    } else if (type === 'commissions') {
      rawData = commissions.map(c => ({
        'Investment Deed ID': c.investmentId,
        'Beneficiary Staff ID': c.employeeId,
        'Tier Rank': c.tier,
        'Commissions Earned LKR': c.amount,
        'Payout Date': c.payoutDate,
        'Payout Status': c.status,
      }));
      filename = 'CeylonGreenLife_Commissions_Overhead';
    }

    const ws = XLSX.utils.json_to_sheet(rawData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, type.toUpperCase());
    XLSX.writeFile(wb, `${filename}_${new Date().toISOString().substring(0, 10)}.xlsx`);
  };

  // Consolidator Backup - Export everything to an elegant master workbook
  const handleExportFullBackup = () => {
    const wb = XLSX.utils.book_new();

    // Sheet 1: Employees
    const empData = employees.map(({ id, ...rest }) => rest);
    const wsEmp = XLSX.utils.json_to_sheet(empData);
    XLSX.utils.book_append_sheet(wb, wsEmp, 'EMPLOYEES');

    // Sheet 2: Investors
    const invrData = investors.map(({ id, ...rest }) => rest);
    const wsInvr = XLSX.utils.json_to_sheet(invrData);
    XLSX.utils.book_append_sheet(wb, wsInvr, 'INVESTORS');

    // Sheet 3: Investments
    const invmtData = investments.map(({ id, ...rest }) => rest);
    const wsInvmt = XLSX.utils.json_to_sheet(invmtData);
    XLSX.utils.book_append_sheet(wb, wsInvmt, 'INVESTMENTS');

    // Sheet 4: Commissions
    const commData = commissions.map(({ id, ...rest }) => rest);
    const wsComm = XLSX.utils.json_to_sheet(commData);
    XLSX.utils.book_append_sheet(wb, wsComm, 'COMMISSIONS');

    XLSX.writeFile(wb, `CeylonGreenLife_MASTER_BACKUP_${new Date().toISOString().substring(0, 10)}.xlsx`);
  };

  // Consolidated Backup Ingest Parser
  const handleImportBackup = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (!files || files.length === 0) return;
    processExcelBackup(files[0]);
  };

  const scrollToFileUpload = () => {
    if (fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  const processExcelBackup = (file: File) => {
    setImportStatus(null);
    const reader = new FileReader();
    reader.onload = async (e) => {
      try {
        const data = e.target?.result;
        if (!data) throw new Error('Could not read binary files.');
        
        const workbook = XLSX.read(data, { type: 'binary' });

        const requiredSheets = ['EMPLOYEES', 'INVESTORS', 'INVESTMENTS', 'COMMISSIONS'];
        const missing = requiredSheets.filter(sheet => !workbook.SheetNames.includes(sheet));
        if (missing.length > 0) {
          throw new Error(`Invalid backup format. Missing spreadsheet sheets: ${missing.join(', ')}`);
        }

        // De-serialize rows
        const employeesRaw = XLSX.utils.sheet_to_json<Employee>(workbook.Sheets['EMPLOYEES']);
        const investorsRaw = XLSX.utils.sheet_to_json<Investor>(workbook.Sheets['INVESTORS']);
        const investmentsRaw = XLSX.utils.sheet_to_json<Investment>(workbook.Sheets['INVESTMENTS']);
        const commissionsRaw = XLSX.utils.sheet_to_json<Commission>(workbook.Sheets['COMMISSIONS']);

        // Type conversion overrides to ensure numbers don't load as strings
        const cleanEmployees = employeesRaw.map(r => ({
          employeeId: String(r.employeeId || ''),
          name: String(r.name || ''),
          designation: r.designation,
          reportingTo: r.reportingTo ? String(r.reportingTo) : '',
          branch: String(r.branch || 'Colombo Branch'),
          status: r.status as 'Active' | 'Inactive',
          phone: r.phone ? String(r.phone) : '',
          email: r.email ? String(r.email) : '',
        }));

        const cleanInvestors = investorsRaw.map(r => ({
          investorId: String(r.investorId || ''),
          nic: String(r.nic || ''),
          name: String(r.name || ''),
          phone: String(r.phone || ''),
          email: r.email ? String(r.email) : '',
          address: r.address ? String(r.address) : '',
        }));

        const cleanInvestments = investmentsRaw.map(r => ({
          investmentId: String(r.investmentId || ''),
          investorId: String(r.investorId || ''),
          agentId: String(r.agentId || ''),
          plotDetails: String(r.plotDetails || ''),
          investmentAmount: Number(r.investmentAmount || 0),
          durationMonths: Number(r.durationMonths || 60),
          installmentType: r.installmentType,
          date: String(r.date || ''),
          status: r.status,
        }));

        const cleanCommissions = commissionsRaw.map(r => ({
          investmentId: String(r.investmentId || ''),
          employeeId: String(r.employeeId || ''),
          tier: r.tier,
          amount: Number(r.amount || 0),
          payoutDate: String(r.payoutDate || ''),
          status: r.status,
        }));

        // Restore to indexedDB
        await onRestoreDatabase({
          employees: cleanEmployees,
          investors: cleanInvestors,
          investments: cleanInvestments,
          commissions: cleanCommissions,
        });

        setImportStatus({
          success: true,
          msg: `Database restoration completed successfully! Parsed ${cleanEmployees.length} employees, ${cleanInvestors.length} customers, ${cleanInvestments.length} contracts, and ${cleanCommissions.length} commissions entries.`,
        });
      } catch (err: any) {
        setImportStatus({
          success: false,
          msg: `Parsing error: ${err.message || 'Corrupted spreadsheet structure.'}`,
        });
      }
    };

    reader.onerror = () => {
      setImportStatus({ success: false, msg: 'File reading failure.' });
    };

    reader.readAsBinaryString(file);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsHovered(true);
  };

  const handleDragLeave = () => {
    setIsHovered(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsHovered(false);
    const files = e.dataTransfer.files;
    if (files && files.length > 0) {
      processExcelBackup(files[0]);
    }
  };

  const triggerResetToDefault = async () => {
    const confirm = window.confirm('This will wipe out all temporary modifications and restore Ceylon Green Life default demo corporate profiles. Proceed?');
    if (confirm) {
      await onResetToDefaults();
      setImportStatus({ success: true, msg: 'Database reset to default Ceylon green templates.' });
    }
  };

  const triggerClearAll = async () => {
    const confirm = window.confirm('WARNING: THIS WILL IRREVERSIBLY ERASE the entirety of your local IndexedDB entries. This leaves the system bank empty. Proceed?');
    if (confirm) {
      await onClearAll();
      setImportStatus({ success: true, msg: 'All database folders cleared.' });
    }
  };

  return (
    <div id="backup-tab" className="space-y-6">
      
      {/* Upper header */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4 bg-white p-4 rounded-xl border border-slate-100 shadow-sm">
        <div className="space-y-1">
          <h2 className="text-xl font-bold font-sans text-slate-900 flex items-center gap-2">
            <Database className="text-emerald-700" size={24} />
            Data Center & Excel exports
          </h2>
          <p className="text-xs text-slate-500 font-sans">
            Oversee corporate spreadsheet reports download pathways and absolute local storage recovery.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

        {/* Column 1: SheetJS Master Backup and Recovery */}
        <div className="space-y-6">
          <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm space-y-4">
            <h3 className="font-bold text-slate-950 text-sm tracking-wide flex items-center gap-1.5 font-sans">
              <Database size={18} className="text-emerald-800" />
              Consolidated Excel Database Backup
            </h3>
            <p className="text-xs text-slate-500 font-sans leading-relaxed">
              Maintain operational redundancy offline. Since browser storage (IndexedDB) is bound to cookie lifetimes, we strongly recommend compiling full CSV backup snapshots periodically. This file restores the system perfectly.
            </p>

            <button
              id="btn-export-backup"
              onClick={handleExportFullBackup}
              className="w-full flex items-center justify-center gap-2 p-3 bg-emerald-950 font-semibold hover:bg-emerald-900 transition-colors text-white text-xs rounded-xl shadow-md cursor-pointer"
            >
              <Download size={16} />
              Compile & Export Master Database (.xlsx)
            </button>

            {/* Drag & Drop Upload Zone */}
            <div 
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              onClick={scrollToFileUpload}
              className={`border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-all ${
                isHovered 
                  ? 'border-emerald-600 bg-emerald-50 text-emerald-950' 
                  : 'border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-500'
              }`}
            >
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleImportBackup}
                accept=".xlsx"
                className="hidden"
              />
              <Upload size={32} className={`mx-auto mb-3 ${isHovered ? 'text-emerald-700' : 'text-slate-400'}`} />
              <p className="text-xs font-bold font-sans">
                Drag & Drop Master Backup Workbook Here
              </p>
              <p className="text-[10px] text-slate-400 mt-1">
                Supports strictly the multi-sheet CeylonGreenLife backups compiled format to rebuild IndexDB.
              </p>
            </div>

            {/* Ingest messages */}
            {importStatus && (
              <div className={`p-4 rounded-xl border text-xs flex items-start gap-2.5 ${
                importStatus.success 
                  ? 'bg-emerald-50 border-emerald-100 text-emerald-900' 
                  : 'bg-rose-50 border-rose-100 text-rose-900'
              }`}>
                {importStatus.success ? <CheckCircle className="shrink-0 text-emerald-700" size={16} /> : <AlertTriangle className="shrink-0 text-rose-700" size={16} />}
                <p className="font-medium leading-relaxed">{importStatus.msg}</p>
              </div>
            )}
          </div>

          {/* Database Reset Console */}
          <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm space-y-4">
            <h3 className="font-bold text-slate-900 text-sm tracking-wide flex items-center gap-1.5 font-sans">
              <AlertTriangle size={18} className="text-amber-600" />
              Administrative Cleansing & Templates
            </h3>
            <p className="text-xs text-slate-500 font-sans leading-relaxed">
              Need to clear data for real deployment or reload Ceylon green default mock matrices? Use these administrative commands.
            </p>

            <div className="grid grid-cols-2 gap-3">
              <button
                id="btn-restore-defaults"
                onClick={triggerResetToDefault}
                className="p-3 border border-slate-200 hover:bg-slate-50 hover:border-slate-300 transition-all rounded-xl text-xs font-semibold text-slate-800 flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <ListRestart size={14} className="text-emerald-700" />
                Restore Seed Data
              </button>
              <button
                id="btn-clear-db"
                onClick={triggerClearAll}
                className="p-3 border border-rose-150 bg-rose-50/50 hover:bg-rose-50 transition-all rounded-xl text-xs font-semibold text-rose-900 flex items-center justify-center gap-1.5 cursor-pointer border-rose-200"
              >
                <Trash2 size={14} className="text-rose-700" />
                Wipe Local IndexDB
              </button>
            </div>
          </div>
        </div>

        {/* Column 2: Specific Spreadsheet Downloader Cards */}
        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm space-y-4">
          <h3 className="font-bold text-slate-950 text-sm tracking-wide flex items-center gap-1.5 font-sans">
            <FileSpreadsheet size={18} className="text-emerald-800" />
            Corporate Excel spreadsheet Export Modules
          </h3>
          <p className="text-xs text-slate-500 leading-relaxed font-sans">
            Compile individual styled worksheet ledger tables ready to attach to corporate monthly summaries or presentation channels.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
            
            {/* Sheet 1 */}
            <div className="p-4 bg-slate-50 rounded-xl border border-slate-100 flex flex-col justify-between space-y-3">
              <div>
                <span className="font-bold text-xs text-slate-900 block leading-tight">Employees Hierarchy</span>
                <p className="text-[10px] text-slate-400 mt-1 font-sans">List designation indexes, reporting commanders, and branches.</p>
              </div>
              <button
                id="export-sheet-employees"
                onClick={() => handleExportTable('employees')}
                className="p-2 py-1.5 bg-white border border-slate-200 text-slate-800 hover:bg-slate-50 text-[11px] font-semibold rounded-lg flex items-center justify-center gap-1 cursor-pointer"
              >
                <Download size={12} />
                Download Directory Sheet
              </button>
            </div>

            {/* Sheet 2 */}
            <div className="p-4 bg-slate-50 rounded-xl border border-slate-100 flex flex-col justify-between space-y-3">
              <div>
                <span className="font-bold text-xs text-slate-900 block leading-tight">Investors Registry</span>
                <p className="text-[10px] text-slate-400 mt-1 font-sans">List customer codes, verified NIC identifiers, and address lines.</p>
              </div>
              <button
                id="export-sheet-investors"
                onClick={() => handleExportTable('investors')}
                className="p-2 py-1.5 bg-white border border-slate-200 text-slate-800 hover:bg-slate-50 text-[11px] font-semibold rounded-lg flex items-center justify-center gap-1 cursor-pointer"
              >
                <Download size={12} />
                Download Stack Sheet
              </button>
            </div>

            {/* Sheet 3 */}
            <div className="p-4 bg-slate-50 rounded-xl border border-slate-100 flex flex-col justify-between space-y-3">
              <div>
                <span className="font-bold text-xs text-slate-900 block leading-tight">Plot Investments Ledger</span>
                <p className="text-[10px] text-slate-400 mt-1 font-sans">Principal agreement amounts, booking values, terms, soil details.</p>
              </div>
              <button
                id="export-sheet-investments"
                onClick={() => handleExportTable('investments')}
                className="p-2 py-1.5 bg-white border border-slate-200 text-slate-800 hover:bg-slate-50 text-[11px] font-semibold rounded-lg flex items-center justify-center gap-1 cursor-pointer"
              >
                <Download size={12} />
                Download Ledgers Sheet
              </button>
            </div>

            {/* Sheet 4 */}
            <div className="p-4 bg-slate-50 rounded-xl border border-slate-100 flex flex-col justify-between space-y-3">
              <div>
                <span className="font-bold text-xs text-slate-900 block leading-tight">Commissions overheads</span>
                <p className="text-[10px] text-slate-400 mt-1 font-sans">Direct agent incentives and manager indirect override rewards ledger.</p>
              </div>
              <button
                id="export-sheet-commissions"
                onClick={() => handleExportTable('commissions')}
                className="p-2 py-1.5 bg-white border border-slate-200 text-slate-800 hover:bg-slate-50 text-[11px] font-semibold rounded-lg flex items-center justify-center gap-1 cursor-pointer"
              >
                <Download size={12} />
                Download Payout Sheet
              </button>
            </div>

          </div>

          <div className="p-4 bg-emerald-50 rounded-xl text-xs text-emerald-800 font-semibold flex items-start gap-2 border border-emerald-100 mt-4 leading-relaxed font-sans">
            <span>ℹ️</span>
            <span>Ceylon Green Life Plantation databases run strictly inside this web browser cache. No data ever leaves your screen. Always file exports when switching devices.</span>
          </div>
        </div>

      </div>

    </div>
  );
}
