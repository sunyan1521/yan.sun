import { StrategyConfig, LongbridgeConfig } from './types';

export const DEFAULT_STRATEGY: StrategyConfig = {
  symbol: '700.HK', // Tencent as default for HK market example
  fastWindow: 10,
  slowWindow: 50,
  initialCapital: 100000,
  riskFreeRate: 0.02,
};

export const DEFAULT_LONGBRIDGE_CONFIG: LongbridgeConfig = {
  appKey: '',
  appSecret: '',
  accessToken: '',
  isLive: false,
};

export const MOCK_SYMBOLS = ['700.HK', '9988.HK', 'AAPL.US', 'TSLA.US', 'NVDA.US', 'BTC.US'];
export const TIMEFRAMES = ['1H', '4H', '1D', '1W'];