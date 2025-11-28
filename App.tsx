import React, { useState, useEffect, useCallback, useRef } from 'react';
import { StrategyPanel } from './components/StrategyPanel';
import { ChartContainer } from './components/ChartContainer';
import { MetricsGrid, OrderBlotter } from './components/MetricsCard';
import { AIChat } from './components/AIChat';
import { StrategyConfig, BacktestResult, ChatMessage, LongbridgeConfig, Order, Position } from './types';
import { DEFAULT_STRATEGY, DEFAULT_LONGBRIDGE_CONFIG } from './constants';
import { runBacktest } from './services/backtestEngine';
import { analyzeStrategy, chatWithQuant, generatePythonCode } from './services/geminiService';
import { LongbridgeService } from './services/longbridgeService';
import { Code, BookOpen, Layers, Zap } from 'lucide-react';

const App: React.FC = () => {
  // Strategy State
  const [config, setConfig] = useState<StrategyConfig>(DEFAULT_STRATEGY);
  const [lbConfig, setLbConfig] = useState<LongbridgeConfig>(DEFAULT_LONGBRIDGE_CONFIG);
  const [result, setResult] = useState<BacktestResult | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  
  // Live Trading State
  const [isLiveRunning, setIsLiveRunning] = useState(false);
  const [isTestingConnection, setIsTestingConnection] = useState(false);
  const [liveOrders, setLiveOrders] = useState<Order[]>([]);
  const [livePositions, setLivePositions] = useState<Position[]>([]);
  const [systemLogs, setSystemLogs] = useState<string[]>([]);
  const lbService = useRef<LongbridgeService | null>(null);

  // Chat State
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isChatLoading, setIsChatLoading] = useState(false);
  
  // Tab State
  const [activeTab, setActiveTab] = useState<'chat' | 'code'>('chat');
  const [generatedCode, setGeneratedCode] = useState<string>('# 运行回测以生成 Python 代码...');

  const addLog = (msg: string) => {
    setSystemLogs(prev => [`[${new Date().toLocaleTimeString()}] ${msg}`, ...prev].slice(0, 50));
  };

  // Initialize Longbridge Service
  useEffect(() => {
    lbService.current = new LongbridgeService(lbConfig);
    lbService.current.setCallbacks({
      onLog: addLog,
      onOrderUpdate: (orders: Order[]) => setLiveOrders(orders),
      onPositionUpdate: (positions: Position[]) => setLivePositions(positions)
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Update service config when UI changes
  useEffect(() => {
    if (lbService.current) {
        // Since we re-instantiate or just use config in connect, we might just update the ref's internal config if we exposed a setter,
        // but for now we re-instantiate on action.
    }
  }, [lbConfig]);

  // Run initial backtest on mount
  useEffect(() => {
    handleRunBacktest();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleRunBacktest = useCallback(async () => {
    setIsAnalyzing(true);
    const backtestResult = runBacktest(config);
    setResult(backtestResult);

    const systemMsg: ChatMessage = {
      id: Date.now().toString(),
      role: 'model',
      text: `${config.symbol} 回测完成。总收益率: ${backtestResult.metrics.totalReturn.toFixed(2)}%。正在分析结果...`,
      timestamp: Date.now()
    };
    setMessages(prev => [...prev, systemMsg]);

    try {
      const analysis = await analyzeStrategy(config, backtestResult);
      const analysisMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: 'model',
        text: analysis,
        timestamp: Date.now()
      };
      setMessages(prev => [...prev, analysisMsg]);
      const code = await generatePythonCode(config);
      setGeneratedCode(code);
    } catch (err) {
      console.error(err);
    } finally {
      setIsAnalyzing(false);
    }
  }, [config]);

  const handleTestConnection = async () => {
    if (isLiveRunning) return;
    setIsTestingConnection(true);
    
    // Ensure service is fresh with latest config
    lbService.current = new LongbridgeService(lbConfig);
    lbService.current.setCallbacks({
      onLog: addLog,
      onOrderUpdate: (orders: Order[]) => setLiveOrders(orders),
      onPositionUpdate: (positions: Position[]) => setLivePositions(positions)
    });

    await lbService.current.testConnection();
    setIsTestingConnection(false);
  };

  const toggleLiveTrading = async () => {
    if (isLiveRunning) {
      // Stop
      lbService.current?.disconnect();
      setIsLiveRunning(false);
      addLog('实盘交易已停止。');
    } else {
      // Start
      if (!lbConfig.appKey) {
        alert("请输入长桥 App Key");
        return;
      }
      setIsLiveRunning(true);
      
      lbService.current = new LongbridgeService(lbConfig);
      lbService.current.setCallbacks({
        onLog: addLog,
        onOrderUpdate: (orders: Order[]) => setLiveOrders(orders),
        onPositionUpdate: (positions: Position[]) => setLivePositions(positions)
      });

      const connected = await lbService.current.connect();
      if (connected) {
        await lbService.current.subscribeQuote(config.symbol);
        // Simulate a trade for demo purposes
        setTimeout(() => {
           lbService.current?.submitOrder(config.symbol, 'BUY', 100, 0);
        }, 3000);
      } else {
        setIsLiveRunning(false);
      }
    }
  };

  const handleSendMessage = async (text: string) => {
    const newMsg: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      text,
      timestamp: Date.now()
    };
    setMessages(prev => [...prev, newMsg]);
    setIsChatLoading(true);

    const history = messages.map(m => ({ role: m.role, text: m.text }));
    const responseText = await chatWithQuant(text, history);

    const responseMsg: ChatMessage = {
      id: (Date.now() + 1).toString(),
      role: 'model',
      text: responseText,
      timestamp: Date.now()
    };
    setMessages(prev => [...prev, responseMsg]);
    setIsChatLoading(false);
  };

  return (
    <div className="min-h-screen bg-gray-950 text-gray-200 font-sans p-4 md:p-6">
      {/* Header */}
      <header className="mb-6 flex items-center justify-between border-b border-gray-800 pb-4">
        <div className="flex items-center gap-3">
          <div className="bg-blue-600 p-2 rounded-lg">
             <Layers className="text-white w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-white tracking-tight">QuantAI 量化交易</h1>
            <p className="text-xs text-gray-500 font-mono">POWERED BY GEMINI 2.5 & LONGBRIDGE</p>
          </div>
        </div>
        <div className="flex gap-4 text-sm text-gray-400 items-center">
           {isLiveRunning && (
             <span className="flex items-center gap-2 text-emerald-400 bg-emerald-400/10 px-3 py-1 rounded-full animate-pulse border border-emerald-400/20">
               <Zap className="w-3 h-3" /> 实盘交易进行中
             </span>
           )}
           <span>状态: <span className="text-emerald-400">系统正常</span></span>
        </div>
      </header>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 h-[calc(100vh-140px)]">
        
        {/* Left Column: Config (3 cols) */}
        <div className="lg:col-span-3 h-full overflow-y-auto">
          <StrategyPanel 
            config={config} 
            longbridgeConfig={lbConfig}
            onConfigChange={setConfig} 
            onLbConfigChange={setLbConfig}
            onRunBacktest={handleRunBacktest}
            onToggleLive={toggleLiveTrading}
            onTestConnection={handleTestConnection}
            isAnalyzing={isAnalyzing}
            isLiveRunning={isLiveRunning}
            isTestingConnection={isTestingConnection}
          />
        </div>

        {/* Middle Column: Visuals (5 cols) */}
        <div className="lg:col-span-5 flex flex-col gap-6 h-full overflow-y-auto">
          {!lbConfig.isLive && result && <MetricsGrid metrics={result.metrics} />}
          {!lbConfig.isLive && result && <ChartContainer data={result.data} />}
          
          {lbConfig.isLive && (
            <div className="flex-1 min-h-[400px]">
               <OrderBlotter orders={liveOrders} positions={livePositions} />
            </div>
          )}

          {/* System Logs */}
          <div className="bg-gray-850 border border-gray-750 rounded-lg p-4 flex-1 max-h-[300px] flex flex-col">
             <h3 className="text-sm font-medium text-gray-400 mb-2 flex items-center justify-between">
                <span>系统日志 (System Logs)</span>
                <span className="text-xs text-gray-600">tail -f</span>
             </h3>
             <div className="font-mono text-xs text-gray-500 space-y-1 overflow-y-auto flex-1 bg-gray-900/50 p-2 rounded">
                {systemLogs.length === 0 && <p className="opacity-50">等待系统事件...</p>}
                {systemLogs.map((log, i) => (
                  <p key={i} className={log.includes('错误') ? 'text-red-400' : log.includes('Longbridge') ? 'text-blue-300' : ''}>
                    {log}
                  </p>
                ))}
             </div>
          </div>
        </div>

        {/* Right Column: AI Assistant (4 cols) */}
        <div className="lg:col-span-4 h-full flex flex-col">
          {/* Tab Switcher */}
          <div className="flex bg-gray-800 rounded-t-lg border-b border-gray-750">
            <button 
              onClick={() => setActiveTab('chat')}
              className={`flex-1 py-3 text-sm font-medium flex items-center justify-center gap-2 transition-colors ${activeTab === 'chat' ? 'text-blue-400 border-b-2 border-blue-500 bg-gray-850' : 'text-gray-400 hover:text-gray-200'}`}
            >
              <BookOpen className="w-4 h-4" /> 智能分析师
            </button>
            <button 
              onClick={() => setActiveTab('code')}
              className={`flex-1 py-3 text-sm font-medium flex items-center justify-center gap-2 transition-colors ${activeTab === 'code' ? 'text-blue-400 border-b-2 border-blue-500 bg-gray-850' : 'text-gray-400 hover:text-gray-200'}`}
            >
              <Code className="w-4 h-4" /> 生成代码
            </button>
          </div>

          <div className="flex-1 bg-gray-850 rounded-b-lg border-x border-b border-gray-750 overflow-hidden relative">
            {activeTab === 'chat' ? (
              <AIChat 
                messages={messages} 
                onSendMessage={handleSendMessage}
                isLoading={isChatLoading} 
              />
            ) : (
              <div className="h-full w-full overflow-auto bg-[#0d1117] p-4 font-mono text-xs text-gray-300">
                <pre>{generatedCode}</pre>
              </div>
            )}
          </div>
        </div>

      </div>
    </div>
  );
};

export default App;