import type {
  Transaction,
  PaginatedResponse,
  TransactionFilters,
  Reward,
  CoinBalance,
  RedemptionResponse,
  CategoryAnalytics,
  MonthlyAnalytics,
} from '@/types';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

class APIError extends Error {
  constructor(public status: number, message: string) {
    super(message);
    this.name = 'APIError';
  }
}

async function fetchAPI<T>(endpoint: string, options?: RequestInit): Promise<T> {
  const url = `${API_URL}${endpoint}`;
  
  try {
    const response = await fetch(url, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...options?.headers,
      },
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new APIError(
        response.status,
        errorData.detail || `API Error: ${response.statusText}`
      );
    }

    return response.json();
  } catch (error) {
    if (error instanceof APIError) {
      throw error;
    }
    throw new Error(`Network error: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

function buildQueryString(params: Record<string, any>): string {
  const query = new URLSearchParams();
  
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      query.append(key, String(value));
    }
  });
  
  const queryString = query.toString();
  return queryString ? `?${queryString}` : '';
}

export const api = {
  // Transactions
  async getTransactions(
    filters: TransactionFilters = {}
  ): Promise<PaginatedResponse<Transaction>> {
    const queryString = buildQueryString(filters);
    return fetchAPI<PaginatedResponse<Transaction>>(
      `/api/transactions${queryString}`
    );
  },

  async getTransaction(id: string): Promise<Transaction> {
    return fetchAPI<Transaction>(`/api/transactions/${id}`);
  },

  // Rewards
  async getCoinBalance(): Promise<CoinBalance> {
    return fetchAPI<CoinBalance>('/api/rewards/balance');
  },

  async getRewardsCatalogue(): Promise<Reward[]> {
    return fetchAPI<Reward[]>('/api/rewards/catalogue');
  },

  async redeemReward(rewardId: number): Promise<RedemptionResponse> {
    return fetchAPI<RedemptionResponse>('/api/rewards/redeem', {
      method: 'POST',
      body: JSON.stringify({ reward_id: rewardId }),
    });
  },

  // Analytics
  async getCategoryAnalytics(filters?: {
    status?: string;
    start_date?: string;
    end_date?: string;
  }): Promise<CategoryAnalytics[]> {
    const queryString = buildQueryString(filters || {});
    return fetchAPI<CategoryAnalytics[]>(`/api/analytics/category${queryString}`);
  },

  async getMonthlyAnalytics(filters?: {
    category?: string;
    status?: string;
  }): Promise<MonthlyAnalytics[]> {
    const queryString = buildQueryString(filters || {});
    return fetchAPI<MonthlyAnalytics[]>(`/api/analytics/monthly${queryString}`);
  },
};

export { APIError };
