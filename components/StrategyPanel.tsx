import React, { ChangeEvent, useState } from 'react';
import { StrategyConfig, LongbridgeConfig } from '../types';
import { MOCK_SYMBOLS } from '../constants';
import { Settings, Activity, Lock, Key, Radio, CheckCircle, AlertCircle, Loader2, AlertTriangle } from 'lucide-react';

interface StrategyPanelProps {
  config: StrategyConfig;
  longbridgeConfig: LongbridgeConfig;
  onConfigChange: (newConfig: StrategyConfig) => void;
  onLbConfigChange: (newConfig: LongbridgeConfig) => void;
  onRunBacktest: () => void;
  onToggleLive: () => void;
  onTestConnection: () => void;
  isAnalyzing: boolean;
  isLiveRunning: boolean;
  isTestingConnection: boolean;
}

export const StrategyPanel: React.FC<StrategyPanelProps> = ({ 
  config, 
  longbridgeConfig, 
  onConfigChange, 
  onLbConfigChange, 
  onRunBacktest, 
  onToggleLive,
  onTestConnection,
  isAnalyzing,
  isLiveRunning,
  isTestingConnection
}) => {
  const [mode, setMode] = useState<'backtest' | 'live'>('backtest');

  const handleChange = (e: ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    onConfigChange({
      ...config,
      [name]: name === 'symbol' ? value : Number(value)
    });
  };

  const handleLbChange = (e: ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    onLbConfigChange({
      ...longbridgeConfig,
      [name]: value
    });
  };

  return (
    <div className="bg-gray-850 border border-gray-750 rounded-lg p-5 shadow-lg h-full flex flex-col">
      {/* Mode Switcher */}
      <div className="flex bg-gray-950 p-1 rounded-lg mb-6 border border-gray-800">
        <button
          onClick={() => { setMode('backtest'); onLbConfigChange({ ...longbridgeConfig, isLive: false }); }}
          className={`flex-1 py-2 text-sm font-medium rounded-md transition-all flex items-center justify-center gap-2 ${
            mode === 'backtest' 
              ? 'bg-gray-800 text-white shadow' 
              : 'text-gray-400 hover:text-gray-200'
          }`}
        >
          <Settings className="w-4 h-4" /> 策略回测
        </button>
        <button
          onClick={() => { setMode('live'); onLbConfigChange({ ...longbridgeConfig, isLive: true }); }}
          className={`flex-1 py-2 text-sm font-medium rounded-md transition-all flex items-center justify-center gap-2 ${
            mode === 'live' 
              ? 'bg-blue-900/30 text-blue-400 shadow border border-blue-500/30' 
              : 'text-gray-400 hover:text-gray-200'
          }`}
        >
          <Activity className="w-4 h-4" /> 实盘交易
        </button>
      </div>

      <div className="space-y-5 flex-1 overflow-y-auto">
        {/* Strategy Params (Common) */}
        <div>
          <label className="block text-sm font-medium text-gray-400 mb-1">标的代码 (Symbol)</label>
          <select 
            name="symbol" 
            value={config.symbol} 
            onChange={handleChange}
            className="w-full bg-gray-950 border border-gray-700 text-white rounded px-3 py-2 focus:ring-1 focus:ring-blue-500 outline-none"
          >
            {MOCK_SYMBOLS.map(s => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-400 mb-1">快线周期 (Fast MA)</label>
            <input 
              type="number" 
              name="fastWindow" 
              value={config.fastWindow} 
              onChange={handleChange}
              className="w-full bg-gray-950 border border-gray-700 text-white rounded px-3 py-2 focus:ring-1 focus:ring-blue-500 outline-none"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-400 mb-1">慢线周期 (Slow MA)</label>
            <input 
              type="number" 
              name="slowWindow" 
              value={config.slowWindow} 
              onChange={handleChange}
              className="w-full bg-gray-950 border border-gray-700 text-white rounded px-3 py-2 focus:ring-1 focus:ring-blue-500 outline-none"
            />
          </div>
        </div>

        {/* Live Trading Specific Config */}
        {mode === 'live' && (
          <div className="pt-4 border-t border-gray-800 space-y-4">
            <div className="flex items-center gap-2 text-blue-400 mb-2">
               <Lock className="w-4 h-4" />
               <h3 className="text-sm font-semibold">长桥 (Longbridge) API 设置</h3>
            </div>
            
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-gray-500 mb-1">App Key</label>
                <div className="relative">
                  <Key className="absolute left-3 top-2.5 w-3 h-3 text-gray-600" />
                  <input 
                    type="password" 
                    name="appKey" 
                    value={longbridgeConfig.appKey} 
                    onChange={handleLbChange}
                    placeholder="输入 App Key"
                    className="w-full pl-8 bg-gray-950 border border-gray-700 text-white rounded px-3 py-2 text-sm focus:ring-1 focus:ring-blue-500 outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-500 mb-1">App Secret</label>
                <input 
                  type="password" 
                  name="appSecret" 
                  value={longbridgeConfig.appSecret} 
                  onChange={handleLbChange}
                  placeholder="输入 App Secret"
                  className="w-full bg-gray-950 border border-gray-700 text-white rounded px-3 py-2 text-sm focus:ring-1 focus:ring-blue-500 outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-500 mb-1">Access Token</label>
                <input 
                  type="password" 
                  name="accessToken" 
                  value={longbridgeConfig.accessToken} 
                  onChange={handleLbChange}
                  placeholder="输入 Access Token"
                  className="w-full bg-gray-950 border border-gray-700 text-white rounded px-3 py-2 text-sm focus:ring-1 focus:ring-blue-500 outline-none"
                />
              </div>
            </div>
            
            <button
              onClick={onTestConnection}
              disabled={isTestingConnection || isLiveRunning}
              className="w-full py-2 bg-gray-800 hover:bg-gray-700 border border-gray-700 text-gray-300 rounded text-xs transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {isTestingConnection ? <Loader2 className="w-3 h-3 animate-spin" /> : <CheckCircle className="w-3 h-3" />}
              {isTestingConnection ? "正在连接 API..." : "测试连接 (Test Connection)"}
            </button>

            <div className="bg-amber-900/20 border border-amber-900/50 p-3 rounded text-xs text-amber-200 flex gap-2">
               <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
               <p>真实 SDK 模式：代码将加载 'longport' 模块。请确保在具备 Node.js 环境的后端或本地运行，否则测试连接会失败。</p>
            </div>
          </div>
        )}

        {/* Backtest Specific Config */}
        {mode === 'backtest' && (
          <div>
            <label className="block text-sm font-medium text-gray-400 mb-1">初始资金 (Capital)</label>
            <input 
              type="number" 
              name="initialCapital" 
              value={config.initialCapital} 
              onChange={handleChange}
              className="w-full bg-gray-950 border border-gray-700 text-white rounded px-3 py-2 focus:ring-1 focus:ring-blue-500 outline-none"
            />
          </div>
        )}

        {/* Action Button */}
        {mode === 'backtest' ? (
          <button 
            onClick={onRunBacktest}
            disabled={isAnalyzing}
            className="w-full mt-4 bg-blue-600 hover:bg-blue-500 text-white font-medium py-2.5 px-4 rounded transition-colors flex items-center justify-center gap-2"
          >
            {isAnalyzing ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" /> 正在分析...
              </>
            ) : (
               <>
                <Settings className="w-4 h-4" /> 开始回测
               </>
            )}
          </button>
        ) : (
          <button 
            onClick={onToggleLive}
            disabled={isTestingConnection}
            className={`w-full mt-4 font-medium py-2.5 px-4 rounded transition-colors flex items-center justify-center gap-2 ${
              isLiveRunning 
                ? 'bg-red-600 hover:bg-red-500 text-white' 
                : 'bg-emerald-600 hover:bg-emerald-500 text-white'
            }`}
          >
             {isLiveRunning ? (
               <>停止交易</>
             ) : (
               <>
                 <Radio className="w-4 h-4" /> {longbridgeConfig.appKey ? '启动实盘' : '启动实盘 (需配置 Key)'}
               </>
             )}
          </button>
        )}
      </div>
    </div>
  );
};