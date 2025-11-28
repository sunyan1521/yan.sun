import { LongbridgeConfig, Order, Position } from '../types';

// 真实的 Longbridge SDK 集成
// 注意：'longport' SDK 通常需要 Node.js 环境（因为它依赖底层 Rust 绑定或 native modules）。
// 在纯浏览器环境中，动态导入可能会失败或缺少核心依赖。
// 这段代码是为生产环境准备的真实逻辑。

export class LongbridgeService {
  private config: LongbridgeConfig;
  private isConnected: boolean = false;
  private tradeContext: any = null;
  private quoteContext: any = null;
  
  private callbacks: {
    onLog: (msg: string) => void;
    onOrderUpdate: (orders: Order[]) => void;
    onPositionUpdate: (positions: Position[]) => void;
  } = { onLog: () => {}, onOrderUpdate: () => {}, onPositionUpdate: () => {} };

  constructor(config: LongbridgeConfig) {
    this.config = config;
  }

  setCallbacks(callbacks: any) {
    this.callbacks = { ...this.callbacks, ...callbacks };
  }

  // 动态加载 SDK 以避免在不支持的环境中直接崩溃
  private async loadSDK() {
    try {
      this.callbacks.onLog(`[System] 正在加载 'longport' SDK...`);
      // @ts-ignore
      const sdk = await import('longport');
      return sdk;
    } catch (e: any) {
      console.error("SDK Load Error:", e);
      this.callbacks.onLog(`[严重错误] 无法加载 'longport' SDK。`);
      this.callbacks.onLog(`[提示] 'longport' 需要 Node.js 环境。如果您在浏览器中预览，这是预期行为。`);
      this.callbacks.onLog(`[操作] 请在本地 Node.js 项目中运行 'npm install longport'。`);
      throw new Error("SDK_NOT_FOUND");
    }
  }

  async testConnection(): Promise<boolean> {
    this.callbacks.onLog(`[System] 开始测试长桥 API 连接 (Real SDK Mode)...`);
    
    if (!this.config.appKey || !this.config.appSecret || !this.config.accessToken) {
       this.callbacks.onLog(`[错误] 缺少必要的配置信息 (App Key, Secret, Token)`);
       return false;
    }

    try {
      const { Config, QuoteContext } = await this.loadSDK();
      
      this.callbacks.onLog(`[Longbridge] 初始化 Config...`);
      const conf = new Config({
        appKey: this.config.appKey,
        appSecret: this.config.appSecret,
        accessToken: this.config.accessToken
      });

      this.callbacks.onLog(`[Longbridge] 正在建立行情连接 (QuoteContext)...`);
      // 真实的连接请求
      const ctx = await QuoteContext.getConnection(conf);
      this.callbacks.onLog(`[Longbridge] 行情连接建立成功！Session ID: ${ctx.sessionId || 'N/A'}`);
      
      // 测试订阅
      const symbol = '700.HK';
      this.callbacks.onLog(`[Longbridge] 测试订阅行情: ${symbol}`);
      await ctx.subscribe([symbol], ['Quote'], true);
      this.callbacks.onLog(`[Longbridge] 订阅成功。连接测试通过。`);
      
      // 清理连接
      // ctx.close(); 
      return true;

    } catch (e: any) {
      this.callbacks.onLog(`[错误] 连接测试失败: ${e.message || e}`);
      return false;
    }
  }

  async connect(): Promise<boolean> {
    this.callbacks.onLog(`[Longbridge] 正在初始化交易会话...`);

    try {
      const { Config, TradeContext, QuoteContext } = await this.loadSDK();
      
      const conf = new Config({
        appKey: this.config.appKey,
        appSecret: this.config.appSecret,
        accessToken: this.config.accessToken
      });

      // 初始化交易上下文
      this.callbacks.onLog(`[Longbridge] 连接交易网关...`);
      this.tradeContext = await TradeContext.getConnection(conf);
      
      // 注册订单回调
      this.tradeContext.setOnOrderChange((order: any) => {
          this.handleOrderUpdate(order);
      });

      // 初始化行情上下文
      this.callbacks.onLog(`[Longbridge] 连接行情网关...`);
      this.quoteContext = await QuoteContext.getConnection(conf);
      
      this.isConnected = true;
      this.callbacks.onLog(`[Longbridge] 所有服务已连接。`);
      
      // 获取初始资产/持仓
      // const assets = await this.tradeContext.getAccountBalance();
      // this.callbacks.onLog(`[Longbridge] 资产已更新。`);
      
      return true;

    } catch (e: any) {
      this.callbacks.onLog(`[错误] 连接失败: ${e.message || e}`);
      return false;
    }
  }

  async subscribeQuote(symbol: string) {
    if (!this.isConnected || !this.quoteContext) return;
    try {
        await this.quoteContext.subscribe([symbol], ['Quote', 'Depth'], true);
        this.callbacks.onLog(`[Longbridge] 已订阅 ${symbol} 实时行情。`);
        
        // 设置行情回调
        this.quoteContext.setOnQuote((symbol: string, quote: any) => {
            // 这里可以处理实时价格更新
            // console.log(symbol, quote);
        });
    } catch (e: any) {
        this.callbacks.onLog(`[错误] 订阅失败: ${e.message}`);
    }
  }

  async submitOrder(symbol: string, side: 'BUY' | 'SELL', qty: number, price: number = 0): Promise<Order | null> {
    if (!this.isConnected || !this.tradeContext) {
        this.callbacks.onLog(`[错误] 未连接交易服务`);
        return null;
    }

    try {
        const { OrderSide, OrderType, TimeInForce } = await this.loadSDK();
        
        const orderSide = side === 'BUY' ? OrderSide.Buy : OrderSide.Sell;
        const orderType = price > 0 ? OrderType.LO : OrderType.MO;

        this.callbacks.onLog(`[Longbridge] 提交订单: ${side} ${qty} ${symbol} @ ${price || 'MKT'}`);
        
        const params = {
            symbol: symbol,
            side: orderSide,
            orderType: orderType,
            submittedQuantity: qty,
            submittedPrice: price > 0 ? price : undefined,
            timeInForce: TimeInForce.Day,
            remark: "QuantAI Auto Trade"
        };

        const response = await this.tradeContext.submitOrder(params);
        this.callbacks.onLog(`[Longbridge] 订单提交成功。ID: ${response.orderId}`);
        
        // 返回一个临时对象，实际更新会通过 onOrderChange 回调
        return {
            id: response.orderId,
            symbol,
            side,
            quantity: qty,
            price,
            type: price > 0 ? 'LO' : 'MO',
            status: 'SUBMITTED',
            timestamp: Date.now()
        };

    } catch (e: any) {
        this.callbacks.onLog(`[错误] 下单失败: ${e.message}`);
        return null;
    }
  }

  // 将 SDK 的订单对象转换为 UI 使用的 Order 对象
  private handleOrderUpdate(sdkOrder: any) {
      // 需要根据实际 SDK 返回结构进行映射
      // 这里是一个通用映射示例
      const order: Order = {
          id: sdkOrder.orderId,
          symbol: sdkOrder.symbol,
          side: sdkOrder.side === 'Buy' ? 'BUY' : 'SELL',
          quantity: parseInt(sdkOrder.submittedQuantity),
          price: parseFloat(sdkOrder.price || sdkOrder.submittedPrice || '0'),
          type: sdkOrder.orderType === 'LO' ? 'LO' : 'MO',
          status: this.mapStatus(sdkOrder.status),
          timestamp: parseInt(sdkOrder.submittedAt) * 1000 || Date.now()
      };
      
      // 更新本地状态（此处简化处理，实际应合并列表）
      this.callbacks.onOrderUpdate([order]); 
      this.callbacks.onLog(`[Longbridge] 订单状态更新: ${order.status}`);
  }

  private mapStatus(sdkStatus: string): 'SUBMITTED' | 'FILLED' | 'CANCELLED' | 'REJECTED' {
      const s = sdkStatus.toUpperCase();
      if (s.includes('FILLED')) return 'FILLED';
      if (s.includes('CANCEL')) return 'CANCELLED';
      if (s.includes('REJECT') || s.includes('FAIL')) return 'REJECTED';
      return 'SUBMITTED';
  }

  disconnect() {
    this.isConnected = false;
    if (this.tradeContext) { 
        // this.tradeContext.close(); // 如果 SDK 支持
    }
    if (this.quoteContext) {
        // this.quoteContext.close();
    }
    this.callbacks.onLog(`[Longbridge] 连接已断开。`);
  }
}