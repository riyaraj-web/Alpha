export interface Transaction {
  id: string;
  merchant: string;
  amount: number;
  category: string;
  status: 'completed' | 'pending' | 'failed';
  transaction_date: string;
  created_at: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  pages: number;
}

export interface TransactionFilters {
  category?: string;
  status?: string;
  merchant?: string;
  min_amount?: number;
  max_amount?: number;
  start_date?: string;
  end_date?: string;
  sort_by?: 'transaction_date' | 'amount' | 'merchant';
  sort_order?: 'asc' | 'desc';
  page?: number;
  limit?: number;
}

export interface Reward {
  id: number;
  name: string;
  description: string;
  coin_cost: number;
  image_url?: string;
  available: boolean;
}

export interface CoinBalance {
  total_coins: number;
  coins_spent: number;
  current_balance: number;
}

export interface RedemptionResponse {
  success: boolean;
  coins_spent: number;
  remaining_balance: number;
  message: string;
}

export interface CategoryAnalytics {
  category: string;
  total_amount: number;
  transaction_count: number;
  percentage: number;
}

export interface MonthlyAnalytics {
  month: string;
  total_amount: number;
  transaction_count: number;
}

export type SortOrder = 'asc' | 'desc';
export type SortField = 'transaction_date' | 'amount' | 'merchant';
