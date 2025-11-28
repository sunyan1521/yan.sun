import React from 'react';
import { TrendingUp, TrendingDown, Activity, DollarSign, List, Briefcase } from 'lucide-react';
import { Order, Position } from '../types';

interface MetricProps {
  label: string;
  value: string;
  trend?: 'up' | 'down' | 'neutral';
  icon: React.ReactNode;
}

const MetricItem: React.FC<MetricProps> = ({ label, value, trend, icon }) => (
  <div className="bg-gray-850 p-4 rounded-lg border border-gray-750 shadow-md flex items-center justify-between">
    <div>
      <p className="text-sm text-gray-400 mb-1">{label}</p>
      <h4 className={`text-xl font-bold ${trend === 'up' ? 'text-emerald-400' : trend === 'down' ? 'text-rose-400' : 'text-white'}`}>
        {value}
      </h4>
    </div>
    <div className="p-3 bg-gray-800 rounded-full text-gray-300">
      {icon}
    </div>
  </div>
);

interface MetricsGridProps {
  metrics: {
    totalReturn: number;
    sharpeRatio: number;
    maxDrawdown: number;
    trades: number;
    winRate: number;
  };
}

export const MetricsGrid: React.FC<MetricsGridProps> = ({ metrics }) => {
  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
      <MetricItem 
        label="总收益率" 
        value={`${metrics.totalReturn >= 0 ? '+' : ''}${metrics.totalReturn.toFixed(2)}%`}
        trend={metrics.totalReturn >= 0 ? 'up' : 'down'}
        icon={<TrendingUp className="w-5 h-5" />}
      />
      <MetricItem 
        label="夏普比率" 
        value={metrics.sharpeRatio.toFixed(2)}
        trend={metrics.sharpeRatio > 1 ? 'up' : 'neutral'}
        icon={<Activity className="w-5 h-5" />}
      />
      <MetricItem 
        label="最大回撤" 
        value={`-${metrics.maxDrawdown.toFixed(2)}%`}
        trend="down"
        icon={<TrendingDown className="w-5 h-5" />}
      />
      <MetricItem 
        label="交易次数" 
        value={metrics.trades.toString()}
        trend="neutral"
        icon={<DollarSign className="w-5 h-5" />}
      />
    </div>
  );
};

interface OrderBlotterProps {
  orders: Order[];
  positions: Position[];
}

export const OrderBlotter: React.FC<OrderBlotterProps> = ({ orders, positions }) => {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 h-full">
      {/* Positions */}
      <div className="bg-gray-850 rounded-lg border border-gray-750 p-4 flex flex-col">
        <div className="flex items-center gap-2 mb-4">
          <Briefcase className="w-4 h-4 text-emerald-400" />
          <h3 className="font-semibold text-white">当前持仓</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left text-gray-400">
            <thead className="text-xs uppercase bg-gray-800 text-gray-400">
              <tr>
                <th className="px-3 py-2">标的</th>
                <th className="px-3 py-2">数量</th>
                <th className="px-3 py-2">均价</th>
                <th className="px-3 py-2">市值</th>
              </tr>
            </thead>
            <tbody>
              {positions.length === 0 ? (
                <tr><td colSpan={4} className="text-center py-4 text-gray-600">无活跃持仓</td></tr>
              ) : (
                positions.map((pos, i) => (
                  <tr key={i} className="border-b border-gray-800 hover:bg-gray-800/50">
                    <td className="px-3 py-2 font-medium text-white">{pos.symbol}</td>
                    <td className="px-3 py-2">{pos.quantity}</td>
                    <td className="px-3 py-2">{pos.avgPrice.toFixed(2)}</td>
                    <td className="px-3 py-2 text-emerald-400">{pos.marketValue || '-'}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Orders */}
      <div className="bg-gray-850 rounded-lg border border-gray-750 p-4 flex flex-col">
        <div className="flex items-center gap-2 mb-4">
          <List className="w-4 h-4 text-blue-400" />
          <h3 className="font-semibold text-white">最近订单</h3>
        </div>
        <div className="overflow-x-auto">
           <table className="w-full text-sm text-left text-gray-400">
            <thead className="text-xs uppercase bg-gray-800 text-gray-400">
              <tr>
                <th className="px-3 py-2">时间</th>
                <th className="px-3 py-2">标的</th>
                <th className="px-3 py-2">方向</th>
                <th className="px-3 py-2">状态</th>
              </tr>
            </thead>
            <tbody>
              {orders.length === 0 ? (
                 <tr><td colSpan={4} className="text-center py-4 text-gray-600">暂无订单</td></tr>
              ) : (
                orders.slice(0, 8).map((order) => (
                  <tr key={order.id} className="border-b border-gray-800 hover:bg-gray-800/50">
                    <td className="px-3 py-2 text-xs">{new Date(order.timestamp).toLocaleTimeString()}</td>
                    <td className="px-3 py-2">{order.symbol}</td>
                    <td className={`px-3 py-2 font-medium ${order.side === 'BUY' ? 'text-emerald-400' : 'text-rose-400'}`}>
                      {order.side === 'BUY' ? '买入' : '卖出'}
                    </td>
                    <td className="px-3 py-2">
                      <span className={`px-1.5 py-0.5 rounded text-[10px] ${
                        order.status === 'FILLED' ? 'bg-emerald-900/50 text-emerald-400' :
                        order.status === 'SUBMITTED' ? 'bg-blue-900/50 text-blue-400' : 
                        'bg-gray-700 text-gray-300'
                      }`}>
                        {order.status}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};