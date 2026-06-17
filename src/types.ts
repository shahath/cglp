export type Designation =
  | 'Sales Agent'
  | 'Sales Consultant'
  | 'Sales Executive'
  | 'Branch Manager'
  | 'Regional Manager'
  | 'Zonal Manager'
  | 'Assistant General Manager'
  | 'General Manager';

export const DESIGNATION_RANK: Record<Designation, number> = {
  'Sales Agent': 1,
  'Sales Consultant': 2,
  'Sales Executive': 3,
  'Branch Manager': 4,
  'Regional Manager': 5,
  'Zonal Manager': 6,
  'Assistant General Manager': 7,
  'General Manager': 8,
};

export const DESIGNATIONS: Designation[] = [
  'Sales Agent',
  'Sales Consultant',
  'Sales Executive',
  'Branch Manager',
  'Regional Manager',
  'Zonal Manager',
  'Assistant General Manager',
  'General Manager',
];

export interface Employee {
  id?: number;
  employeeId: string; // unique code e.g. EMP001
  name: string;
  designation: Designation;
  reportingTo: string; // employeeId of parent (or "None" / empty)
  branch: string;
  status: 'Active' | 'Inactive';
  phone?: string;
  email?: string;
}

export interface Investor {
  id?: number;
  investorId: string; // unique code e.g. INV1001
  nic: string;
  name: string;
  phone: string;
  email: string;
  address?: string;
}

export type InstallmentType = 'One-Time' | 'Monthly' | 'Quarterly' | 'Bi-Annual' | 'Annual';

export interface Investment {
  id?: number;
  investmentId: string; // unique code e.g. INV-PL-001
  investorId: string; // selected investor NIC or investorId
  agentId: string; // selected employee EMPxxx
  plotDetails: string; // e.g., "Maha Oya Coconut Plot 24"
  investmentAmount: number;
  durationMonths: number;
  installmentType: InstallmentType;
  date: string; // YYYY-MM-DD
  status: 'Active' | 'Completed' | 'Pending' | 'Cancelled';
  planId?: string;
  beneficiaryName?: string;
  beneficiaryPhone?: string;
  beneficiaryNicOrRelation?: string;
  nomineeName?: string;
  nomineePhone?: string;
  nomineeNicOrRelation?: string;
}

export interface Commission {
  id?: number;
  investmentId: string;
  employeeId: string; // EMPxxx
  tier: Designation; // Tier when this was calculated
  amount: number;
  payoutDate: string; // YYYY-MM-DD
  status: 'Pending' | 'Paid';
}
