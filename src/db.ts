import Dexie, { type Table } from 'dexie';
import type { Employee, Investor, Investment, Commission } from './types';

class CeylonGreenLifeDB extends Dexie {
  employees!: Table<Employee, number>;
  investors!: Table<Investor, number>;
  investments!: Table<Investment, number>;
  commissions!: Table<Commission, number>;

  constructor() {
    super('CeylonGreenLifeDB');
    this.version(1).stores({
      employees: '++id, employeeId, name, designation, reportingTo, branch, status',
      investors: '++id, investorId, nic, name, phone, email',
      investments: '++id, investmentId, investorId, agentId, plotDetails, investmentAmount, durationMonths, installmentType, date, status',
      commissions: '++id, investmentId, employeeId, tier, amount, payoutDate, status',
    });
  }
}

export const db = new CeylonGreenLifeDB();

// Function to populate initial green plantation corporate data if database is empty
export async function seedInitialData() {
  const employeeCount = await db.employees.count();
  if (employeeCount > 0) return;

  // Let's seed hierarchy from General Manager down to Sales Agent
  const defaultEmployees: Employee[] = [
    {
      employeeId: 'EMP001',
      name: 'Ruwan Wijewardene',
      designation: 'General Manager',
      reportingTo: '',
      branch: 'Head Office',
      status: 'Active',
      phone: '0771234567',
      email: 'ruwan.w@ceylongreenlife.lts',
    },
    {
      employeeId: 'EMP002',
      name: 'Priyantha Perera',
      designation: 'Assistant General Manager',
      reportingTo: 'EMP001',
      branch: 'Head Office',
      status: 'Active',
      phone: '0772345678',
      email: 'priyantha.p@ceylongreenlife.lts',
    },
    {
      employeeId: 'EMP003',
      name: 'Sanduni Silva',
      designation: 'Zonal Manager',
      reportingTo: 'EMP002',
      branch: 'Western Province Zonal Office',
      status: 'Active',
      phone: '0773456789',
      email: 'sanduni.s@ceylongreenlife.lts',
    },
    {
      employeeId: 'EMP004',
      name: 'Kusal Fernando',
      designation: 'Regional Manager',
      reportingTo: 'EMP003',
      branch: 'Colombo West Region',
      status: 'Active',
      phone: '0774567890',
      email: 'kusal.f@ceylongreenlife.lts',
    },
    {
      employeeId: 'EMP005',
      name: 'Tharindu Jayasinghe',
      designation: 'Branch Manager',
      reportingTo: 'EMP004',
      branch: 'Colombo Branch',
      status: 'Active',
      phone: '0775678901',
      email: 'tharindu.j@ceylongreenlife.lts',
    },
    {
      employeeId: 'EMP006',
      name: 'Kasun Rajapaksha',
      designation: 'Sales Executive',
      reportingTo: 'EMP005',
      branch: 'Colombo Branch',
      status: 'Active',
      phone: '0776789012',
      email: 'kasun.r@ceylongreenlife.lts',
    },
    {
      employeeId: 'EMP007',
      name: 'Dilani Fernando',
      designation: 'Sales Consultant',
      reportingTo: 'EMP006',
      branch: 'Colombo Branch',
      status: 'Active',
      phone: '0777890123',
      email: 'dilani.f@ceylongreenlife.lts',
    },
    {
      employeeId: 'EMP008',
      name: 'Amila Wijesinghe',
      designation: 'Sales Agent',
      reportingTo: 'EMP007',
      branch: 'Colombo Branch',
      status: 'Active',
      phone: '0778901234',
      email: 'amila.w@ceylongreenlife.lts',
    },
    {
      employeeId: 'EMP009',
      name: 'Hashan Perera',
      designation: 'Sales Agent',
      reportingTo: 'EMP007',
      branch: 'Colombo Branch',
      status: 'Active',
      phone: '0779012345',
      email: 'hashan.p@ceylongreenlife.lts',
    },
  ];

  const defaultInvestors: Investor[] = [
    {
      investorId: 'INV1001',
      nic: '197812345678',
      name: 'Dr. Ananda Jayasundera',
      phone: '0714561234',
      email: 'ajayasundera@gmail.com',
      address: 'No 45, Horton Place, Colombo 07',
    },
    {
      investorId: 'INV1002',
      nic: '198598765432',
      name: 'Samantha Wickramasinghe',
      phone: '0729876543',
      email: 'sam.wick@gmail.com',
      address: 'No 12, Chilaw Road, Negombo',
    },
    {
      investorId: 'INV1003',
      nic: '199245609821',
      name: 'Prof. Nelum Rajapakse',
      phone: '0754433221',
      email: 'nelum.r@unilanka.lk',
      address: 'Rajagiriya Heritage Heights, Rajagiriya',
    },
  ];

  const defaultInvestments: Investment[] = [
    {
      investmentId: 'INV-PL-001',
      investorId: 'INV1001',
      agentId: 'EMP008', // Secured by Amila Wijesinghe
      plotDetails: 'Anuradhapura Teak Forest Plot T-54 (1.5 Acres)',
      investmentAmount: 1800000,
      durationMonths: 60,
      installmentType: 'One-Time',
      date: '2026-01-15',
      status: 'Active',
    },
    {
      investmentId: 'INV-PL-002',
      investorId: 'INV1002',
      agentId: 'EMP009', // Secured by Hashan Perera
      plotDetails: 'Mathugama Sandalwood Lot S-102 (0.5 Acres)',
      investmentAmount: 1200000,
      durationMonths: 36,
      installmentType: 'Monthly',
      date: '2026-03-10',
      status: 'Active',
    },
    {
      investmentId: 'INV-PL-003',
      investorId: 'INV1003',
      agentId: 'EMP008', // Secured by Amila Wijesinghe
      plotDetails: 'Kurunegala Coconut Estate C-12 (2 Acres)',
      investmentAmount: 3500000,
      durationMonths: 120,
      installmentType: 'Annual',
      date: '2026-05-20',
      status: 'Active',
    },
  ];

  // Store lists to DB
  await db.employees.bulkAdd(defaultEmployees);
  await db.investors.bulkAdd(defaultInvestors);
  await db.investments.bulkAdd(defaultInvestments);

  // Generate initial commissions for the first 3 investments based on the reporting structure
  // Commission rates configured:
  // - 10% for the Sales Agent securing the deal
  // - 3% for the direct reporting line parent (Sales Consultant)
  // - 2% for the Sales Executive
  // - 1.5% for the Branch Manager
  // - 1% for the Regional Manager
  // - 0.75% for Zonal Manager
  // - 0.5% for Assistant General Manager
  // - 0.25% for General Manager
  const defaultCommissions: Commission[] = [];

  const rates: { [key: string]: number } = {
    'Sales Agent': 0.10,
    'Sales Consultant': 0.03,
    'Sales Executive': 0.02,
    'Branch Manager': 0.015,
    'Regional Manager': 0.010,
    'Zonal Manager': 0.0075,
    'Assistant General Manager': 0.005,
    'General Manager': 0.0025,
  };

  // Helper inside seeder to build commission chains for initial data
  const emps = defaultEmployees;
  for (const inv of defaultInvestments) {
    let currentAgent = emps.find(e => e.employeeId === inv.agentId);
    while (currentAgent) {
      const rate = rates[currentAgent.designation] || 0.01;
      const commissionAmount = inv.investmentAmount * rate;
      defaultCommissions.push({
        investmentId: inv.investmentId,
        employeeId: currentAgent.employeeId,
        tier: currentAgent.designation,
        amount: Math.round(commissionAmount),
        payoutDate: inv.date,
        status: 'Paid',
      });
      // Traversal up reports
      if (currentAgent.reportingTo) {
        currentAgent = emps.find(e => e.employeeId === currentAgent!.reportingTo);
      } else {
        currentAgent = undefined;
      }
    }
  }

  await db.commissions.bulkAdd(defaultCommissions);
}
