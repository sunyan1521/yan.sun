export interface MarketData {
  date: string;
  price: number;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
  maFast?: number;
  maSlow?: number;
  signal?: 'buy' | 'sell' | 'hold';
  strategyReturn?: number;
  cumulativeReturn?: number;
}

export interface StrategyConfig {
  symbol: string;
  fastWindow: number;
  slowWindow: number;
  initialCapital: number;
  riskFreeRate: number;
}

export interface LongbridgeConfig {
  appKey: string;
  appSecret: string;
  accessToken: string;
  isLive: boolean;
}

export interface Order {
  id: string;
  symbol: string;
  side: 'BUY' | 'SELL';
  quantity: number;
  price: number; // 0 for market
  type: 'LO' | 'MO'; // Limit or Market
  status: 'SUBMITTED' | 'FILLED' | 'CANCELLED' | 'REJECTED';
  timestamp: number;
}

export interface Position {
  symbol: string;
  quantity: number;
  avgPrice: number;
  marketValue: number;
  unrealizedPnL: number;
}

export interface BacktestResult {
  data: MarketData[];
  metrics: {
    totalReturn: number;
    sharpeRatio: number;
    maxDrawdown: number;
    winRate: number;
    trades: number;
  };
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: number;
  isLoading?: boolean;
}