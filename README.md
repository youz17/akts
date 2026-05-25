# akts

Financial data interface library for TypeScript / Node.js, inspired by [AKShare](https://github.com/akfamily/akshare).

## Install

```bash
npm install akts
```

Requires Node.js >= 18.

## Quick Start

```typescript
import { stock, fund, bond, configure } from 'akts'

// Optional: set proxy or timeout
configure({ proxy: 'http://127.0.0.1:7890', timeout: 15000 })

// Stock: daily K-line (forward-adjusted)
const klines = await stock.getHistory({
  symbol: '000001',
  period: 'daily',
  adjust: 'qfq',
  dateRange: { startDate: '20240101', endDate: '20240601' },
})

if (klines.ok) {
  console.log(klines.data) // StockKLine[]
}

// Stock: real-time quotes
const quotes = await stock.getQuote({ symbols: ['000001', '600519'] })

// Stock: full A-share list
const list = await stock.getList({ market: 'all' })

// Fund: NAV history
const nav = await fund.getNav({ code: '110011' })

// Fund: list all stock-type funds
const funds = await fund.getList({ type: 'stock' })

// Bond: convertible bond list
const cbs = await bond.getConvertibleList()

// Bond: treasury yield curve
const curve = await bond.getYieldCurve({ date: '20240102' })
```

## API

All methods return `Promise<Result<T>>` where:

```typescript
type Result<T> =
  | { ok: true; data: T }
  | { ok: false; error: AktsError }
```

### `stock`

| Method | Returns | Description |
|--------|---------|-------------|
| `stock.getHistory(opts)` | `StockKLine[]` | K-line history (daily/weekly/monthly, adjustable) |
| `stock.getQuote(opts)` | `StockQuote[]` | Real-time quotes |
| `stock.getList(opts)` | `StockQuote[]` | Full stock list with live prices |

### `fund`

| Method | Returns | Description |
|--------|---------|-------------|
| `fund.getNav(opts)` | `FundNav[]` | NAV history |
| `fund.getInfo(opts)` | `FundInfo` | Fund basic info |
| `fund.getHoldings(opts)` | `FundHolding[]` | Top stock holdings |
| `fund.getList(opts)` | `FundInfo[]` | Fund list (filterable by type) |

### `bond`

| Method | Returns | Description |
|--------|---------|-------------|
| `bond.getConvertibleList()` | `ConvertibleBond[]` | All convertible bonds |
| `bond.getYieldCurve(opts)` | `BondYieldCurve[]` | Government bond yield curve |
| `bond.getTreasuryRate(opts)` | `TreasuryRate[]` | Treasury rates |

### Data Sources & Fallback

Each API automatically selects the best data source. You can force a specific source:

```typescript
await stock.getQuote({ symbols: ['000001'], source: 'sina' })
```

| Source | Stock | Fund | Bond |
|--------|-------|------|------|
| Eastmoney (东方财富) | History, Quote, List | NAV, List, Info, Holdings | Convertible, Yield |
| Sina (新浪) | Quote | - | - |

When the primary source fails, the system automatically falls back to the next available source.

### Configuration

```typescript
import { configure } from 'akts'

configure({
  proxy: 'http://127.0.0.1:7890',  // HTTP proxy
  timeout: 15000,                    // Request timeout (ms)
  retries: 3,                        // Retry count
  defaultSource: 'auto',             // 'auto' | 'eastmoney' | 'sina'
  rateLimitDelay: 500,               // Delay between requests (ms)
})
```

## License

MIT
