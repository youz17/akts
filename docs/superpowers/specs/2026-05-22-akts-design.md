# akts — AKShare TypeScript 版设计文档

> 日期: 2026-05-22
> 状态: Approved

## 概述

将 Python [AKShare](https://github.com/akfamily/akshare) 库的核心功能移植为 TypeScript 版本，面向 Node.js 后端。不是 1:1 搬运，而是重新设计的精简版：合并同类数据源为统一接口、用参数控制数据源选择、提供完整 TypeScript 类型支持。

### 范围

- **股票**：A 股/港股/美股行情、K 线、基本面、财务、龙虎榜、融资融券、北向资金、板块
- **基金**：净值、持仓、排名、基金列表
- **债券**：可转债、收益率曲线、国债利率

不包含：期货、期权、宏观经济、外汇、加密货币、空气质量等其他领域。

### 关键决策

| 决策 | 选择 | 理由 |
|---|---|---|
| 运行环境 | Node.js 后端 | 明确需求 |
| 架构 | Source Adapter 模式 | 新增数据源只需加 adapter，不改公开 API；回退逻辑集中管理 |
| API 风格 | 命名空间 (`akts.stock.getHistory()`) | 清晰、可发现性好、tree-shaking 友好 |
| 返回类型 | 强类型数组 (`StockKLine[]`) | TypeScript 原生体验，无额外依赖 |
| 错误处理 | Result 类型 (`{ ok, data } \| { ok, error }`) | 类型安全，不依赖 try/catch |
| 数据源 | 东方财富 + 新浪 + 交易所 + 巨潮 + 金10 + 自动回退 | 全覆盖 + 容错 |
| 包结构 | 单 npm 包 | 简单，一次安装 |
| 包名 | `akts` | 简洁 |
| Node.js 版本 | >= 18 | 需要原生 fetch、ESM 支持 |
| 模块系统 | ESM only（`"type": "module"`） | 现代 Node.js 标准，tree-shaking 友好 |

---

## 项目结构

```
akts/
├── src/
│   ├── index.ts                  # 公开入口：export { stock, fund, bond, configure }
│   ├── types/
│   │   ├── common.ts             # Result<T>, DateRange, Source, AktsError 等通用类型
│   │   ├── stock.ts              # StockKLine, StockQuote, StockInfo, FinancialStatement
│   │   ├── fund.ts               # FundNav, FundInfo, FundHolding
│   │   └── bond.ts               # ConvertibleBond, BondYieldCurve
│   ├── domains/
│   │   ├── stock/
│   │   │   ├── index.ts          # 命名空间入口：getHistory, getQuote, getFinancials...
│   │   │   ├── adapters.ts       # adapter 注册表：优先级映射
│   │   │   └── normalize.ts      # 各源返回数据 → 统一类型的转换逻辑
│   │   ├── fund/
│   │   │   ├── index.ts
│   │   │   ├── adapters.ts
│   │   │   └── normalize.ts
│   │   └── bond/
│   │       ├── index.ts
│   │       ├── adapters.ts
│   │       └── normalize.ts
│   ├── sources/
│   │   ├── eastmoney/
│   │   │   ├── client.ts         # Eastmoney HTTP 请求封装（URL 模板、翻页逻辑）
│   │   │   ├── stock.ts          # 实现 StockAdapter 接口
│   │   │   ├── fund.ts
│   │   │   └── bond.ts
│   │   ├── sina/
│   │   │   ├── client.ts
│   │   │   └── stock.ts
│   │   ├── exchange/             # 上交所/深交所/北交所
│   │   │   ├── client.ts
│   │   │   └── stock.ts
│   │   ├── cninfo/
│   │   │   ├── client.ts
│   │   │   └── stock.ts
│   │   └── jin10/
│   │       ├── client.ts
│   │       └── bond.ts
│   ├── core/
│   │   ├── http.ts               # 统一 HTTP 客户端（重试、超时、代理）
│   │   ├── fallback.ts           # adapter 回退调度引擎
│   │   ├── result.ts             # Result<T> 工具函数（ok, err, isOk, unwrap）
│   │   ├── config.ts             # 全局配置（代理、超时、默认源）
│   │   └── errors.ts             # 类型化错误层级
│   └── utils/
│       ├── date.ts               # 日期解析/格式化
│       ├── number.ts             # 数值清洗（百分比、万/亿转换）
│       └── html.ts               # HTML 表格解析
├── tests/
│   ├── unit/
│   │   ├── normalize/
│   │   └── core/
│   ├── integration/
│   │   └── fixtures/
│   └── e2e/
├── package.json
├── tsconfig.json
└── vitest.config.ts
```

### 分层依赖规则

- `types/` → 纯类型定义，零运行时代码，零导入
- `core/` → 基础设施，不依赖任何具体数据源或领域
- `sources/` → 各数据源的具体实现，只依赖 `core/` 和 `types/`
- `domains/` → 面向用户的 API，编排 `sources/` + `core/fallback`
- `index.ts` → 只做 re-export

禁止循环依赖。`sources/` 之间不互相依赖。

---

## 核心类型系统

### Result 类型

```typescript
type Result<T> =
  | { ok: true; data: T }
  | { ok: false; error: AktsError }

interface AktsError {
  code: 'NETWORK_ERROR' | 'PARSE_ERROR' | 'RATE_LIMIT' | 'SOURCE_UNAVAILABLE' | 'INVALID_PARAM'
  message: string
  source?: string
  cause?: unknown
}
```

### Source 与配置

```typescript
type Source = 'eastmoney' | 'sina' | 'exchange' | 'cninfo' | 'jin10' | 'auto'

interface AktsConfig {
  proxy?: string
  timeout?: number        // 默认 30000ms
  retries?: number        // 默认 3
  defaultSource?: Source  // 默认 'auto'
  rateLimitDelay?: number // 请求间隔（ms），防限流
}
```

### 股票类型

```typescript
interface StockKLine {
  date: string            // 'YYYY-MM-DD'
  open: number
  close: number
  high: number
  low: number
  volume: number
  amount: number
  turnover?: number       // 换手率
  amplitude?: number      // 振幅
  changePercent?: number  // 涨跌幅
  changeAmount?: number   // 涨跌额
}

interface StockQuote {
  symbol: string
  name: string
  price: number
  change: number
  changePercent: number
  volume: number
  amount: number
  high: number
  low: number
  open: number
  previousClose: number
  timestamp: string
}

interface StockInfo {
  symbol: string
  name: string
  market: 'sh' | 'sz' | 'bj'
  industry: string
  listDate: string
  totalShares: number
  floatShares: number
}

interface FinancialStatement {
  symbol: string
  reportDate: string
  reportType: 'annual' | 'q1' | 'q2' | 'q3'
  revenue: number
  netProfit: number
  totalAssets: number
  totalLiabilities: number
  netAssets: number
  eps: number
  roe: number
}

type AdjustType = 'none' | 'qfq' | 'hfq'

interface MarginTradingRecord {
  date: string
  symbol: string
  marginBuy: number         // 融资买入额
  marginBalance: number     // 融资余额
  shortSell: number         // 融券卖出量
  shortBalance: number      // 融券余额
}

interface NorthFlowRecord {
  date: string
  shFlow: number            // 沪股通净流入
  szFlow: number            // 深股通净流入
  totalFlow: number         // 合计净流入
}

interface TopListRecord {
  date: string
  symbol: string
  name: string
  closePrice: number
  changePercent: number
  reason: string            // 上榜原因
  buyAmount: number
  sellAmount: number
  netAmount: number
}

interface SectorInfo {
  code: string
  name: string
  changePercent: number
  totalAmount: number
  leaderSymbol?: string     // 领涨股代码
  leaderName?: string       // 领涨股名称
}
```

### 基金类型

```typescript
interface FundNav {
  date: string
  nav: number
  accumulatedNav: number
  dailyReturn?: number
}

interface FundInfo {
  code: string
  name: string
  type: 'stock' | 'bond' | 'hybrid' | 'money' | 'index' | 'qdii' | 'fof'
  manager: string
  company: string
  establishDate: string
  size: number
}

interface FundHolding {
  fundCode: string
  reportDate: string
  stockSymbol: string
  stockName: string
  holdingPercent: number
  holdingShares: number
  holdingValue: number
}
```

### 债券类型

```typescript
interface ConvertibleBond {
  code: string
  name: string
  price: number
  changePercent: number
  stockSymbol: string
  stockName: string
  conversionPrice: number
  conversionValue: number
  premium: number
}

interface BondYieldCurve {
  date: string
  term: string
  yield: number
}

interface TreasuryRate {
  date: string
  term: string             // '1Y', '3Y', '5Y', '10Y'...
  rate: number
}

interface FundRankingRecord {
  code: string
  name: string
  type: string
  nav: number
  return1w?: number
  return1m?: number
  return3m?: number
  return6m?: number
  return1y?: number
  return3y?: number
}
```

### 通用参数类型

```typescript
interface DateRangeOptions {
  startDate?: string   // 'YYYYMMDD' 或 'YYYY-MM-DD'，均可接受
  endDate?: string
}
```

---

## Source Adapter 架构

### Adapter 接口

每个数据源对每个领域实现统一接口。方法均为可选——不是每个源都支持所有功能。

```typescript
interface StockAdapter {
  readonly source: Source

  getHistory?(opts: {
    symbol: string
    period: 'daily' | 'weekly' | 'monthly'
    adjust: AdjustType
    dateRange?: DateRangeOptions
  }): Promise<Result<StockKLine[]>>

  getQuote?(opts: { symbols: string[] }): Promise<Result<StockQuote[]>>
  getInfo?(opts: { symbol: string }): Promise<Result<StockInfo>>
  getFinancials?(opts: {
    symbol: string
    reportType?: 'annual' | 'q1' | 'q2' | 'q3'
  }): Promise<Result<FinancialStatement[]>>
  getList?(opts: { market?: 'sh' | 'sz' | 'bj' }): Promise<Result<StockInfo[]>>
  getMarginTrading?(opts: { symbol: string }): Promise<Result<MarginTradingRecord[]>>
  getNorthFlow?(opts?: { dateRange?: DateRangeOptions }): Promise<Result<NorthFlowRecord[]>>
  getTopList?(opts: { date: string }): Promise<Result<TopListRecord[]>>
  getSectorList?(): Promise<Result<SectorInfo[]>>
  getSectorHistory?(opts: { sector: string }): Promise<Result<StockKLine[]>>
}

interface FundAdapter {
  readonly source: Source
  getNav?(opts: { code: string; dateRange?: DateRangeOptions }): Promise<Result<FundNav[]>>
  getInfo?(opts: { code: string }): Promise<Result<FundInfo>>
  getHoldings?(opts: { code: string }): Promise<Result<FundHolding[]>>
  getRanking?(opts: { type: string; period: string }): Promise<Result<FundRankingRecord[]>>
  getList?(opts: { type?: string }): Promise<Result<FundInfo[]>>
}

interface BondAdapter {
  readonly source: Source
  getConvertibleList?(): Promise<Result<ConvertibleBond[]>>
  getConvertibleHistory?(opts: { code: string }): Promise<Result<StockKLine[]>>
  getYieldCurve?(opts: { date: string }): Promise<Result<BondYieldCurve[]>>
  getTreasuryRate?(opts?: { dateRange?: DateRangeOptions }): Promise<Result<TreasuryRate[]>>
}
```

### 回退调度引擎

```typescript
// core/fallback.ts
async function executeWithFallback<T>(
  adapters: Array<{ adapter: SourceAdapter; priority: number }>,
  method: string,
  args: unknown[],
  preferredSource?: Source
): Promise<Result<T>>
```

行为：
1. 用户指定 `source` 时，只调用该 adapter
2. `source = 'auto'` 或未指定时，按 priority 升序依次尝试
3. adapter 未实现该方法 → 跳过（不算失败）
4. 请求失败（网络错误、解析错误等）→ 记录，尝试下一个
5. 全部失败 → 返回 `{ ok: false, error }` 包含聚合错误信息

### Adapter 注册表（per domain）

```typescript
// domains/stock/adapters.ts
export const stockAdapters = [
  { adapter: eastmoneyStock, priority: 1 },
  { adapter: sinaStock, priority: 2 },
  { adapter: exchangeStock, priority: 3 },
]
```

优先级数字越小越优先。东方财富覆盖最广、API 最稳定，作为默认首选。

---

## HTTP 层

基于 `undici`（Node.js 官方 HTTP 客户端），封装重试、超时、代理：

```typescript
// core/http.ts
interface HttpOptions {
  timeout?: number
  retries?: number
  retryDelay?: number
  headers?: Record<string, string>
  proxy?: string
}

async function httpGet(url: string, opts?: HttpOptions): Promise<Result<string>>
async function httpGetJson<T>(url: string, opts?: HttpOptions): Promise<Result<T>>
async function httpPost(url: string, body: unknown, opts?: HttpOptions): Promise<Result<string>>
```

选择 `undici` 而非原生 fetch 的原因：
- 原生 `fetch` 的代理支持需要额外配置
- `undici` 是 Node.js 内置 fetch 的底层实现，性能最优
- 提供 `ProxyAgent` 和 `RetryAgent` 等高级特性

### 编码处理

中国数据源经常使用 GBK 编码。使用 `iconv-lite` 处理非 UTF-8 响应。

---

## 公开 API

```typescript
import { stock, fund, bond, configure } from 'akts'

// 全局配置
configure({ proxy: 'http://127.0.0.1:7890', timeout: 15000 })

// === 股票 ===
stock.getHistory({ symbol: '000001', period: 'daily', adjust: 'qfq' })
stock.getQuote({ symbols: ['000001', '600519'] })
stock.getInfo({ symbol: '000001' })
stock.getFinancials({ symbol: '000001' })
stock.getList({ market: 'sh' })
stock.getMarginTrading({ symbol: '000001' })
stock.getNorthFlow()
stock.getTopList({ date: '20240101' })
stock.getSectorList()
stock.getSectorHistory({ sector: 'xxx' })

// === 基金 ===
fund.getNav({ code: '000001' })
fund.getInfo({ code: '000001' })
fund.getHoldings({ code: '000001' })
fund.getRanking({ type: 'stock', period: '1y' })
fund.getList({ type: 'stock' })

// === 债券 ===
bond.getConvertibleList()
bond.getConvertibleHistory({ code: '123456' })
bond.getYieldCurve({ date: '20240101' })
bond.getTreasuryRate()

// 强制使用特定数据源
stock.getHistory({ symbol: '000001', source: 'sina' })
```

所有方法返回 `Promise<Result<T>>`。

---

## 依赖

| 包 | 用途 | 为什么选它 |
|---|---|---|
| `undici` | HTTP 客户端 + 代理 | Node.js 官方，性能最优 |
| `cheerio` | HTML 解析 | 替代 BeautifulSoup，API 类似 jQuery |
| `iconv-lite` | GBK/GB2312 编码转换 | 中国数据源必需 |
| `dayjs` | 日期处理 | 轻量，API 友好 |
| `vitest` (dev) | 测试框架 | 快速，ESM 原生支持 |
| `typescript` (dev) | 编译 | - |

不依赖 pandas 替代品（danfo.js 等）。返回纯 TypeScript 类型化数组。

---

## 测试策略

使用 `vitest`，分三层：

### 单元测试

测试数据归一化逻辑：给定原始 JSON/HTML → 输出正确类型化对象。

```
tests/unit/normalize/eastmoney-stock.test.ts
tests/unit/normalize/sina-stock.test.ts
tests/unit/core/fallback.test.ts
tests/unit/core/result.test.ts
```

### Mock 集成测试

用录制的 HTTP 响应（fixtures）测试完整 adapter 流程。

```
tests/integration/fixtures/      # 真实响应 JSON 快照
tests/integration/stock.test.ts
tests/integration/fund.test.ts
tests/integration/bond.test.ts
```

### E2E 冒烟测试

真实 HTTP 请求，验证数据源是否仍可用。CI 中可通过环境变量跳过。

```
tests/e2e/smoke.test.ts
```

---

## 实施分阶段计划

| 阶段 | 内容 | 交付物 | 预估 API 数 |
|---|---|---|---|
| **P0：基础设施** | core（HTTP、fallback、config、Result、errors）+ types + 项目骨架 + 构建配置 | 可编译的空壳 | 0 |
| **P1：股票 - Eastmoney** | stock 领域 + eastmoney adapter（行情、K 线、基本面） | stock.* 可用 | ~10 |
| **P2：股票 - 多源** | 新增 sina + exchange adapter，验证回退机制 | 回退可用 | +0 API, +2 adapter |
| **P3：基金** | fund 领域 + eastmoney/天天基金 adapter | fund.* 可用 | ~5 |
| **P4：债券** | bond 领域 + 集思录/东财 adapter | bond.* 可用 | ~5 |
| **P5：补全 + 打磨** | cninfo、jin10 等补充源 + 文档 + npm 发布准备 | 发布就绪 | +adapter |

每个阶段独立可交付、可测试。P0+P1 跑通整个架构后，后续阶段主要是新增 adapter 和领域模块。
