import React from 'react';
import {
  ResponsiveContainer,
  ComposedChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  Area
} from 'recharts';
import { MarketData } from '../types';

interface ChartContainerProps {
  data: MarketData[];
}

export const ChartContainer: React.FC<ChartContainerProps> = ({ data }) => {
  if (!data || data.length === 0) {
    return <div className="h-full flex items-center justify-center text-gray-500">暂无数据</div>;
  }

  return (
    <div className="w-full h-[500px] bg-gray-850 rounded-lg p-4 border border-gray-750 shadow-lg">
      <h3 className="text-lg font-medium text-gray-200 mb-4">价格走势与策略表现</h3>
      <ResponsiveContainer width="100%" height="100%">
        <ComposedChart data={data} margin={{ top: 5, right: 20, bottom: 5, left: 0 }}>
          <defs>
            <linearGradient id="colorPrice" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.1}/>
              <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#2d3748" vertical={false} />
          <XAxis 
            dataKey="date" 
            tick={{ fill: '#94a3b8', fontSize: 12 }} 
            axisLine={{ stroke: '#475569' }}
            tickLine={false}
            minTickGap={50}
          />
          <YAxis 
            yAxisId="left"
            tick={{ fill: '#94a3b8', fontSize: 12 }} 
            axisLine={{ stroke: '#475569' }}
            tickLine={false}
            domain={['auto', 'auto']}
            tickFormatter={(value) => value.toFixed(0)}
          />
          <YAxis 
            yAxisId="right"
            orientation="right"
            tick={{ fill: '#94a3b8', fontSize: 12 }} 
            axisLine={false}
            tickLine={false}
            unit="%"
          />
          <Tooltip 
            contentStyle={{ backgroundColor: '#1e293b', borderColor: '#475569', color: '#f1f5f9' }}
            itemStyle={{ color: '#f1f5f9' }}
            labelStyle={{ color: '#94a3b8' }}
          />
          <Legend wrapperStyle={{ paddingTop: '10px' }}/>
          
          <Area 
            yAxisId="left"
            type="monotone" 
            dataKey="close" 
            stroke="#3b82f6" 
            strokeWidth={2}
            fillOpacity={1} 
            fill="url(#colorPrice)" 
            name="收盘价"
            dot={false}
          />
          <Line 
            yAxisId="left"
            type="monotone" 
            dataKey="maFast" 
            stroke="#10b981" 
            strokeWidth={1.5} 
            dot={false}
            name="快线 (MA Fast)" 
          />
          <Line 
            yAxisId="left"
            type="monotone" 
            dataKey="maSlow" 
            stroke="#f59e0b" 
            strokeWidth={1.5} 
            dot={false}
            name="慢线 (MA Slow)" 
          />
           <Line 
            yAxisId="right"
            type="monotone" 
            dataKey="cumulativeReturn" 
            stroke="#8b5cf6" 
            strokeWidth={2} 
            dot={false}
            name="累计收益率 %" 
          />
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
};