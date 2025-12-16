import { useQuery } from '@tanstack/react-query';
import apiClient from './client';
import type { DashboardKPI, Activity } from '@/types';

// Dashboard API types
export interface DashboardSummary {
  kpis: DashboardKPI[];
  pending_actions_count: number;
  spend_by_category: SpendByCategory[];
  spend_trend: SpendTrend[];
}

export interface SpendByCategory {
  category: string;
  amount: number;
  percentage: number;
  color?: string;
}

export interface SpendTrend {
  month: string;
  amount: number;
  budget?: number;
}

export interface PendingAction {
  id: string;
  type: 'PO_APPROVAL' | 'INVOICE_MATCH' | 'RFQ_RESPONSE' | 'CONTRACT_RENEWAL';
  item_number: string;
  item_title: string;
  supplier_name: string;
  amount: number;
  status: string;
  due_date: string | null;
  created_at: string;
}

// API Functions
export async function fetchDashboardKPIs(): Promise<DashboardKPI[]> {
  const response = await apiClient.get('/reports/dashboard/');
  return response.data.kpis || response.data;
}

export async function fetchKPITrend(kpiType: string, period: 'MONTHLY' | 'WEEKLY' = 'MONTHLY', months: number = 12) {
  const response = await apiClient.get(`/reports/dashboard/kpi/${kpiType}/trend/`, {
    params: { period, months },
  });
  return response.data;
}

export async function fetchSpendByCategory(): Promise<SpendByCategory[]> {
  try {
    const response = await apiClient.get('/reports/spend/by-category/');
    return response.data;
  } catch {
    // Return mock data if API not available
    return getMockSpendByCategory();
  }
}

export async function fetchSpendTrend(months: number = 12): Promise<SpendTrend[]> {
  try {
    const response = await apiClient.get('/reports/spend/trend/', {
      params: { months },
    });
    return response.data;
  } catch {
    // Return mock data if API not available
    return getMockSpendTrend();
  }
}

export async function fetchPendingActions(): Promise<PendingAction[]> {
  try {
    const response = await apiClient.get('/reports/pending-actions/');
    return response.data;
  } catch {
    // Return mock data if API not available
    return getMockPendingActions();
  }
}

export async function fetchRecentActivity(limit: number = 10): Promise<Activity[]> {
  try {
    const response = await apiClient.get('/audit/logs/', {
      params: { page_size: limit },
    });
    return response.data.results || response.data;
  } catch {
    // Return mock data if API not available
    return getMockRecentActivity();
  }
}

// React Query Hooks
export function useDashboardKPIs() {
  return useQuery({
    queryKey: ['dashboard', 'kpis'],
    queryFn: fetchDashboardKPIs,
    staleTime: 1000 * 60 * 5, // 5 minutes
    retry: 1,
    // Fallback to mock data on error
    placeholderData: getMockKPIs(),
  });
}

export function useSpendByCategory() {
  return useQuery({
    queryKey: ['dashboard', 'spend-by-category'],
    queryFn: fetchSpendByCategory,
    staleTime: 1000 * 60 * 15, // 15 minutes
  });
}

export function useSpendTrend(months: number = 12) {
  return useQuery({
    queryKey: ['dashboard', 'spend-trend', months],
    queryFn: () => fetchSpendTrend(months),
    staleTime: 1000 * 60 * 15, // 15 minutes
  });
}

export function usePendingActions() {
  return useQuery({
    queryKey: ['dashboard', 'pending-actions'],
    queryFn: fetchPendingActions,
    staleTime: 1000 * 60 * 2, // 2 minutes - refresh more frequently
  });
}

export function useRecentActivity(limit: number = 10) {
  return useQuery({
    queryKey: ['dashboard', 'recent-activity', limit],
    queryFn: () => fetchRecentActivity(limit),
    staleTime: 1000 * 60 * 2, // 2 minutes
  });
}

// Mock data functions for development/fallback
function getMockKPIs(): DashboardKPI[] {
  return [
    {
      kpi_type: 'TOTAL_SPEND_YTD',
      label: 'Total Spend YTD',
      numeric_value: '2450000',
      percentage_value: null,
      count_value: null,
      previous_value: '2178000',
      change_percent: '12.5',
      period_start: '2025-01-01',
      period_end: '2025-12-31',
    },
    {
      kpi_type: 'OPEN_RFX_COUNT',
      label: 'Active RFQs',
      numeric_value: null,
      percentage_value: null,
      count_value: 24,
      previous_value: '22',
      change_percent: '9.1',
      period_start: '2025-01-01',
      period_end: '2025-12-31',
    },
    {
      kpi_type: 'PENDING_APPROVALS',
      label: 'Pending Orders',
      numeric_value: null,
      percentage_value: null,
      count_value: 12,
      previous_value: '15',
      change_percent: '-20',
      period_start: '2025-01-01',
      period_end: '2025-12-31',
    },
    {
      kpi_type: 'AVG_PO_CYCLE_TIME',
      label: 'Avg Cycle Time',
      numeric_value: '4.2',
      percentage_value: null,
      count_value: null,
      previous_value: '5.0',
      change_percent: '-16',
      period_start: '2025-01-01',
      period_end: '2025-12-31',
    },
    {
      kpi_type: 'BUDGET_UTILIZATION',
      label: 'Budget Utilization',
      numeric_value: null,
      percentage_value: '68.5',
      count_value: null,
      previous_value: '62.3',
      change_percent: '6.2',
      period_start: '2025-01-01',
      period_end: '2025-12-31',
    },
  ];
}

function getMockSpendByCategory(): SpendByCategory[] {
  return [
    { category: 'Medical Equipment', amount: 850000, percentage: 34.7, color: '#8B4513' },
    { category: 'Construction', amount: 620000, percentage: 25.3, color: '#D4A84B' },
    { category: 'IT Services', amount: 380000, percentage: 15.5, color: '#2d5a87' },
    { category: 'Facilities', amount: 320000, percentage: 13.1, color: '#6b9ac4' },
    { category: 'Office Supplies', amount: 180000, percentage: 7.3, color: '#a8a093' },
    { category: 'Other', amount: 100000, percentage: 4.1, color: '#d4cfc7' },
  ];
}

function getMockSpendTrend(): SpendTrend[] {
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return months.map((month, i) => ({
    month,
    amount: 180000 + Math.random() * 80000 + (i * 5000),
    budget: 250000,
  }));
}

function getMockPendingActions(): PendingAction[] {
  return [
    {
      id: '1',
      type: 'PO_APPROVAL',
      item_number: 'PO-2025-000142',
      item_title: 'Surgical Equipment Order',
      supplier_name: 'STERIS Corp',
      amount: 45000,
      status: 'pending_approval',
      due_date: '2025-12-18',
      created_at: '2025-12-15T10:30:00Z',
    },
    {
      id: '2',
      type: 'INVOICE_MATCH',
      item_number: 'INV-2025-000089',
      item_title: 'Construction Phase 2',
      supplier_name: 'DANIS Construction',
      amount: 125000,
      status: 'pending',
      due_date: '2025-12-20',
      created_at: '2025-12-14T14:15:00Z',
    },
    {
      id: '3',
      type: 'RFQ_RESPONSE',
      item_number: 'RFQ-2025-000056',
      item_title: 'Wall Protection Materials',
      supplier_name: 'InPro Corp',
      amount: 8750,
      status: 'open',
      due_date: '2025-12-22',
      created_at: '2025-12-13T09:00:00Z',
    },
    {
      id: '4',
      type: 'CONTRACT_RENEWAL',
      item_number: 'CTR-2025-000015',
      item_title: 'Annual Maintenance Agreement',
      supplier_name: 'ASSA ABLOY',
      amount: 32000,
      status: 'expiring',
      due_date: '2025-12-31',
      created_at: '2025-12-10T16:45:00Z',
    },
  ];
}

function getMockRecentActivity(): Activity[] {
  return [
    {
      id: '1',
      action: 'Created RFQ',
      description: 'RFQ-2025-000058 for surgical equipment',
      timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
      user: 'John Doe',
    },
    {
      id: '2',
      action: 'Approved PO',
      description: 'PO-2025-000141 for $32,500',
      timestamp: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(),
      user: 'Jane Smith',
    },
    {
      id: '3',
      action: 'Received Goods',
      description: 'GR-2025-000067 - 50 units received',
      timestamp: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString(),
      user: 'Mike Johnson',
    },
    {
      id: '4',
      action: 'Added Supplier',
      description: 'New supplier: Medical Supplies Inc',
      timestamp: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
      user: 'Sarah Wilson',
    },
    {
      id: '5',
      action: 'Invoice Matched',
      description: 'INV-2025-000088 matched to PO-2025-000139',
      timestamp: new Date(Date.now() - 26 * 60 * 60 * 1000).toISOString(),
      user: 'John Doe',
    },
  ];
}
