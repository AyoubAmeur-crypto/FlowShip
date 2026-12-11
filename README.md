<p align="center">
  <img src="./FinSight_noBg.png" alt="FinSight logo" width="240">
</p>

**Real-Time Financial Intelligence & Market Monitoring Platform**

FinSight is a long-term side project for monitoring financial markets, understanding portfolio exposure, and investigating market developments. This document describes the target product and architecture.

- [Product experience](#product-experience)
- [Core capabilities](#core-capabilities)
- [Technology stack and services](#target-technology-stack)
- [Architecture and data flows](#high-level-architecture)
- [Infrastructure and operations](#infrastructure-architecture)
- [Future AI decision support](#future-ai-decision-support)
- [Repository structure and roadmap](#target-repository-structure)
- [Engineering principles and ADRs](#engineering-principles)

## Product experience

FinSight aims to bring live crypto and stock prices, charts, watchlists, portfolios, alerts, financial news, and market analytics into one workspace. Paper trading, external account synchronization, and real-time notifications extend that workspace as the platform grows. Market monitoring and portfolio analysis deliver value independently of AI. A future agent will use the same deterministic services that power the dashboard.

```text
Collect → Normalize → Stream → Store → Analyze → Visualize → Alert → Assist
```

### Personalized financial profile

```text
User
├── Identity
├── Preferences
│   ├── baseCurrency
│   ├── timezone
│   ├── preferredMarkets
│   └── dashboardPreferences
├── Investment Profile
│   ├── experienceLevel
│   ├── riskTolerance
│   ├── investmentHorizon
│   └── investmentGoals
├── Interests
│   ├── Crypto
│   ├── Stocks
│   ├── ETFs
│   └── Forex (later)
├── Watchlist
│   ├── BTC/USD
│   ├── ETH/USD
│   ├── NVDA
│   └── AAPL
└── Notification Preferences
```

Base currency drives display conversions and portfolio reporting. The timezone controls how timestamps appear. Market interests and watchlists shape dashboard content and relevant news. Alert definitions and notification preferences determine what users receive and through which channels. Investment experience, risk tolerance, horizon, and goals help frame portfolio insights and provide context for future AI research.

### Dashboard vision

The dashboard brings together a market overview, live prices, real-time charts, watchlists, top gainers and losers, trending assets, and volume leaders. Portfolio views show value, PnL, and allocation. Alerts, relevant news, technical indicators, and market events provide context for price movements.

```text
+-----------------------------------------------------------+
| FinSight                  Search        MAD     User   |
+--------------+--------------------------------------------+
| WATCHLIST    | BTC/USD                         LIVE       |
| BTC +4.2%    |                                            |
| ETH -1.1%    |            REAL-TIME CHART                 |
| NVDA +2.7%   |                                            |
| AAPL +0.4%   | Price | Volume | RSI | High/Low            |
+--------------+--------------------------------------------+
| PORTFOLIO    | MARKET OVERVIEW                            |
| 83,420 MAD   | Gainers | Losers | Trending | Volume       |
| +2.8%        | Allocation | PnL | Market Events           |
+--------------+--------------------------------------------+
| ALERTS       | FINANCIAL NEWS                             |
| BTC > 100k   | Latest relevant market stories            |
+--------------+--------------------------------------------+
| AI COPILOT (FUTURE)                                       |
| Research markets, portfolio exposure, and risk            |
+-----------------------------------------------------------+
```

## Core capabilities

| Capability | Target behavior |
|---|---|
| Profile | Manage currency, timezone, dashboard settings, market interests, investment experience, risk tolerance, horizon, goals, and notification preferences. |
| Watchlists | Follow assets such as `BTC/USD`, `ETH/USD`, `NVDA`, `AAPL`, `TSLA`, and `SPY`. See changes and open detailed charts from the dashboard. |
| Market viewer | Display price, percentage change, volume, bid and ask where available, daily high and low, candles, trades, quotes, and market status. |
| Portfolio | Track positions, quantity, average entry price, current value, cost basis, unrealized PnL, allocation, concentration, and exposure. Add realized PnL when transaction history is available. |
| Alerts | Evaluate user-defined conditions against market prices, percentage moves, technical indicators, and portfolio metrics. |
| News | Associate normalized articles with symbols, companies, cryptocurrencies, categories, timestamps, and sources. |
| Analytics | Calculate percentage changes, SMA, EMA, RSI, volatility, momentum, drawdown, volume changes, market rankings, gainers, losers, trending assets, and portfolio analytics. |

### Portfolio progression

```text
Manual portfolio
        ↓
Paper portfolio
        ↓
External portfolio synchronization
        ↓
Broker integration much later
```

The initial portfolio tracks holdings and valuations. Paper trading adds simulated orders and balances. Future integrations with Binance, Alpaca, and other brokers or exchanges should start with read-only access for portfolio synchronization. Real-money trading is outside the initial scope.

### Example alerts

```text
BTC/USD > 100000
ETH/USD < 3000
NVDA daily change > 5%
BTC loses 5% in one hour
RSI > 70
Portfolio loss > 8%
Crypto exposure > 60%
```

## Target technology stack

| Technology | Role |
|---|---|
| Java and Spring Boot | Core business services with validation, transactional persistence, security, and mature integration tooling. |
| Node.js and TypeScript | Asynchronous ingestion, external WebSocket feeds, long-lived connections, and real-time delivery to the frontend. |
| Python and FastAPI | Future research agent using the Python LLM, data science, and ML ecosystem. Start with DeepSeek and tool calling. Evaluate LangGraph when orchestration needs justify it. |
| React or Next.js and TypeScript | Web dashboard using REST for queries, WebSocket subscriptions for updates, and a financial chart library for candles, volume, and indicators. |

## Target microservices

| Service | Technology | Responsibility |
|---|---|---|
| `profile-service` | Spring Boot, PostgreSQL | Own the user business profile, base currency, timezone, market interests, watchlists, investment experience, risk tolerance, investment horizon, goals, and preferences. |
| `portfolio-service` | Spring Boot, PostgreSQL | Own portfolios, holdings, positions, cost basis, allocation, and PnL. Present paper holdings and apply normalized external portfolio updates. |
| `market-stream-service` | Node.js and TypeScript | Ingest external WebSocket feeds, normalize provider payloads, and publish to Kafka. Evaluate Alpaca and Twelve Data early, with Binance and other providers later. |
| `market-data-service` | Spring Boot, Redis, PostgreSQL with TimescaleDB | Serve latest price, market snapshots, asset metadata, historical candles, and market queries. Keep hot state in Redis and durable market history in TimescaleDB. |
| `realtime-service` | Node.js and TypeScript | Consume Kafka events and deliver authorized updates to frontend WebSocket subscribers. |
| `alert-service` | Spring Boot | Own alert definitions and lifecycle. Evaluate price, percentage movement, indicator, and portfolio rules against incoming events and publish `alert.triggered`. |
| `analytics-service` | Spring Boot initially | Compute RSI, SMA, EMA, volatility, momentum, drawdown, gainers, losers, market rankings, and volume analysis. Evaluate Python if quantitative workloads justify it. |
| `news-ingestion-service` | Node.js or Spring Boot | Integrate with news providers, normalize articles, extract and associate symbols, and publish to Kafka. Choose the runtime based on the provider integration. |
| `news-service` | Spring Boot, PostgreSQL | Own normalized articles and history. Provide search and asset-related news APIs for the dashboard and future AI tools. |
| `notification-service` | Planned | Consume `alert.triggered`. Deliver in-app and WebSocket notifications, with email and push planned later. |
| `paper-trading-service` | Spring Boot, planned | Own simulated BUY and SELL orders, paper balances, execution history, simulated positions, and order lifecycle. All execution is simulated. |
| `broker-connection-service` | Spring Boot, future | Connect accounts such as Binance and Alpaca. Start with read-only balances, portfolios, positions, synchronization, and account events. |
| `agent-service` | Python and FastAPI, future | Orchestrate read tools and DeepSeek reasoning to support research. Evaluate LangGraph when workflows justify it. |

## High-level architecture

Edge labels show synchronous REST calls, asynchronous Kafka events, WebSocket streams, and persistence operations.

```mermaid
flowchart LR
    Web["Web frontend"]
    GW["API Gateway"]
    Web -->|REST queries and commands| GW
    Web <-->|WebSocket| GW
    GW <-->|WebSocket proxy| RT["realtime-service"]

    subgraph Business["Business services"]
        Profile["profile-service"]
        Portfolio["portfolio-service"]
        Alerts["alert-service"]
        Market["market-data-service"]
        Analytics["analytics-service"]
        News["news-service"]
        Notify["notification-service"]
    end

    GW -->|REST| Profile & Portfolio & Alerts & Market & Analytics & News & Notify
    Portfolio -->|REST market valuation| Market

    Feeds["Market providers"] -->|WebSocket| Stream["market-stream-service"]
    Stream -->|Publish normalized events| Kafka[("Kafka")]
    NewsProvider["News providers"] -->|Provider API| NewsIn["news-ingestion-service"]
    NewsIn -->|Publish market.news| Kafka
    Kafka -->|Consume market events| Market & Analytics & Alerts & RT
    Kafka -->|Consume news events| News
    Kafka -->|Consume alert.triggered| Notify
    Alerts -->|Publish alert.triggered| Kafka
    Notify -->|Publish delivery events| Kafka
    Kafka -->|Consume delivery events| RT
    Analytics -->|Publish indicator events| Kafka
    Portfolio -->|Publish portfolio.updated| Kafka

    Market -->|Read and write latest state| Redis[("Redis")]
    Market -->|Persist market history| Timescale[("PostgreSQL / TimescaleDB")]
    Profile -->|Persist profiles| ProfileDB[("Profile PostgreSQL")]
    Portfolio -->|Persist portfolios| PortfolioDB[("Portfolio PostgreSQL")]
    News -->|Persist articles| NewsDB[("News PostgreSQL")]

    GW -.->|Future REST| Agent["agent-service"]
    Agent -.->|Future REST read tools| Profile & Portfolio & Market & Analytics & News & Alerts
```

### External market provider adapters

```text
MarketProvider
├── AlpacaProvider
├── TwelveDataProvider
├── BinanceProvider
└── FutureProvider
```

Each adapter translates provider-specific symbols, timestamps, numbers, and payloads into internal contracts at the ingestion boundary. Downstream consumers work with normalized events and can retain provider provenance. New providers can be added without spreading provider-specific JSON or introducing provider lock-in across services.

```json
{
  "eventType": "MARKET_TRADE",
  "symbol": "BTC/USD",
  "price": 93420.12,
  "volume": 0.52,
  "timestamp": "2026-12-11T20:00:00Z",
  "provider": "ALPACA"
}
```

### Kafka event backbone

Potential topics include `market.trade`, `market.quote`, `market.candle`, `market.news`, `alert.triggered`, `portfolio.updated`, `order.created`, and `order.executed`.

```text
market.trade
      ├── Market Data Consumer
      ├── Analytics Consumer
      ├── Alert Consumer
      └── Realtime Consumer
```

Ingestion publishes an event once. Independent consumer groups process it at their own pace, so a slow analytics or alert consumer does not block ingestion. Consumer groups also let each capability scale its processing independently. Partition keys such as normalized symbol can preserve per-symbol ordering within a partition. Future event contracts should cover partitioning, ordering requirements, retries, dead-letter topics, idempotent processing, and compatible schema evolution.

### Redis and time-series storage

| System | Data role |
|---|---|
| Kafka | Event stream for independent consumers and bounded replay. |
| Redis | Fast latest state for snapshots and frequent market reads. |
| PostgreSQL with TimescaleDB | Durable time-series history for historical queries and analysis. |

An example Redis key is `market:BTCUSD`, with fields `price`, `bid`, `ask`, `volume`, `change24h`, and `timestamp`. The timestamp lets consumers detect stale snapshots. Durable records belong in the service-owned database.

### Real-time market flow

```text
External Market Provider
         ↓ WebSocket
market-stream-service
         ↓ normalized events
       Kafka
         ↓
 realtime-service
         ↓ WebSocket through API Gateway
       React
```

This flow powers real-time charts, watchlist updates, and the market ticker. The same market events feed server-side alert evaluation and live portfolio valuation. Browser clients subscribe through the real-time service. Direct browser access to Kafka is prohibited.

### News flow

```text
News Provider
      ↓
news-ingestion-service
      ↓ Kafka
news-service
      ↓ persist
PostgreSQL
      ↑ read
news-service
      ↓ REST through API Gateway
Dashboard
```

The future agent will query `news-service` for timestamped, source-attributed context related to the user's assets.

### External portfolio integration flow

```text
Binance / Broker
        ↓ read-only account data
broker-connection-service
        ↓ normalized holdings
portfolio-service
        ↓ REST through API Gateway
Dashboard
```

FinSight owns the normalized portfolio representation. Provider adapters translate external identifiers, quantities, and account data at the integration boundary.

## Infrastructure architecture

### Infrastructure mental model

| Component | Purpose |
|---|---|
| Spring Cloud Config Server | Centralize application configuration across services and environments. |
| Eureka | Register services and discover available instances. |
| OpenFeign | Declare synchronous Spring HTTP clients for service APIs. |
| Spring Cloud LoadBalancer | Select an instance from service discovery for a client request. |
| API Gateway | Provide the external entry point for REST and WebSocket routes. |
| Kafka | Distribute asynchronous events between producers and consumers. |
| Redis | Serve fast reads of hot or latest state. |
| PostgreSQL | Store durable transactional data with service-level ownership. |
| TimescaleDB | Store and query historical market time series in PostgreSQL. |
| Keycloak | Manage authentication and identity for applications and users. |
| Prometheus | Collect and query metrics for application and infrastructure health. |
| Loki | Aggregate and query application logs. |
| Tempo | Store and query distributed traces. |
| Grafana | Visualize and correlate metrics, logs, and traces. |
| OpenTelemetry | Instrument services and propagate telemetry context across boundaries. |
| Docker and Compose | Package services and run a reproducible local multi-service environment. |
| Kubernetes | Schedule workloads and manage deployments, health checks, and service networking. |
| Helm | Package and parameterize Kubernetes releases across environments. |
| GitHub Actions | Automate builds, tests, image publication, and deployment workflows. |

### Security

The target identity stack uses Keycloak with OAuth 2.0 and OpenID Connect. Clients obtain tokens through the identity provider. The gateway and protected services validate JWTs and enforce authorization and resource ownership. Potential roles include `USER`, `PREMIUM_USER`, and `ADMIN`.

Keep infrastructure secrets and broker credentials server-side. Store sensitive credentials securely, encrypt them in transit and at rest, and restrict access to the services that need them. Separate read-only broker scopes from trading permissions and use the smallest permissions required for synchronization. Audit sensitive actions such as account linking, credential rotation, and permission changes. Initial platform activity covers observation, analysis, and simulated trading.

### Observability

```text
Applications
     ├── Metrics → Prometheus ─┐
     ├── Logs    → Loki ───────┼→ Grafana
     └── Traces  → Tempo ──────┘

OpenTelemetry → instrumentation and context propagation
```

A portfolio valuation trace might follow `Gateway → Portfolio Service → Market Data Service → Redis`. Instrument HTTP and Kafka boundaries so operators can connect a user request or incoming market event to downstream work.

### Resilience

Future Resilience4j policies will address unavailable market or news providers, broker outages, internal service failures, timeouts, rate limits, and temporary network errors.

| Mechanism | Intended use |
|---|---|
| Timeout | Bound waiting on each remote dependency. |
| Retry | Retry eligible transient failures with bounded backoff and idempotency safeguards. |
| Circuit breaker | Pause calls to dependencies that repeatedly fail. |
| Bulkhead | Isolate workloads so one dependency cannot exhaust shared resources. |
| Fallback | Serve a clearly labeled last-known snapshot or partial response when the operation permits it. |
| Rate limiting | Protect downstream services and respect upstream quotas. |

## Future AI decision support

A user might ask, “Based on my profile and portfolio, what opportunities should I investigate today?”

```text
Agent
  ↓
getUserProfile() + getPortfolio()
  ↓
getMarketSnapshot() + getMarketHistory() + getIndicators()
  ↓
getWatchlist() + getRelevantNews() + getTriggeredAlerts()
  ↓
DeepSeek reasoning
  ↓
Evidence-based explanation
```

The agent can explain market moves, compare assets, add risk context, explore scenarios, and suggest assets worth investigating. Responses should identify supporting observations, timestamps, and uncertainty. Future returns remain uncertain.

Prices, holdings, positions, orders, balances, and deterministic financial calculations stay with the business services that own them. The agent reads those values through authorized tools.

```text
Initial model   Agent investigates → User decides

Future model    Agent proposes paper trade → User confirms → Paper Trading Service
```

## Target repository structure

This tree describes the future repository layout.

```text
finsight/
├── services/
│   ├── profile-service/
│   ├── portfolio-service/
│   ├── market-data-service/
│   ├── market-stream-service/
│   ├── realtime-service/
│   ├── alert-service/
│   ├── analytics-service/
│   ├── news-ingestion-service/
│   ├── news-service/
│   ├── notification-service/
│   ├── paper-trading-service/
│   ├── broker-connection-service/
│   └── agent-service/
├── infrastructure/
│   ├── config-server/
│   ├── discovery-server/
│   └── api-gateway/
├── messaging/
│   └── kafka/
├── databases/
│   ├── postgres/
│   ├── redis/
│   └── timescale/
├── observability/
│   ├── prometheus/
│   ├── grafana/
│   ├── loki/
│   └── tempo/
├── deployment/
│   ├── compose/
│   ├── kubernetes/
│   └── helm/
├── frontend/
│   └── web/
├── docs/
│   ├── architecture/
│   ├── adr/
│   ├── api/
│   ├── events/
│   └── diagrams/
├── scripts/
├── .github/
│   └── workflows/
└── README.md
```

## Target roadmap

- [ ] **Phase 1 — Domain Design**
  - [ ] Define the profile, portfolio, market, and alert models.
  - [ ] Define API and event contracts.
  - [ ] Record initial architecture decisions.
- [ ] **Phase 2 — Profile Service** · Manage financial profiles, preferences, and watchlists.
- [ ] **Phase 3 — Portfolio Service** · Track manual holdings, cost basis, and valuations.
- [ ] **Phase 4 — Realtime Market Provider Integration** · Connect an initial feed and normalize its events.
- [ ] **Phase 5 — Kafka** · Publish and consume normalized market events.
- [ ] **Phase 6 — Market Data + Redis + Time-Series Storage** · Serve latest prices and historical candles.
- [ ] **Phase 7 — Realtime WebSocket Frontend** · Stream live dashboard and watchlist updates.
- [ ] **Phase 8 — Alerts** · Evaluate user rules and emit alert events.
- [ ] **Phase 9 — News** · Ingest, search, and associate financial news with assets.
- [ ] **Phase 10 — Analytics** · Calculate indicators, market rankings, and portfolio metrics.
- [ ] **Phase 11 — Security** · Integrate identity, permissions, and audit controls.
- [ ] **Phase 12 — Resilience** · Add dependency-specific failure handling.
- [ ] **Phase 13 — Observability** · Instrument services with metrics, logs, and traces.
- [ ] **Phase 14 — Paper Trading** · Simulate orders, fills, balances, and positions.
- [ ] **Phase 15 — External Portfolio/Broker Integration** · Add read-only account synchronization.
- [ ] **Phase 16 — AI Agent** · Deliver evidence-based research using deterministic tools.
- [ ] **Phase 17 — Docker / Compose** · Package services and define the local stack.
- [ ] **Phase 18 — Kubernetes** · Define workloads, networking, and health checks.
- [ ] **Phase 19 — Helm** · Package configurable deployments.
- [ ] **Phase 20 — CI/CD** · Automate testing, builds, and releases.
- [ ] **Phase 21 — Production Hardening** · Validate recovery, capacity, access controls, and operating procedures.

## Engineering principles

- Design around business capabilities. Create a service when a distinct capability merits its own boundary.
- Give each service ownership of its data. Keep database tables and persistence entities private to their owning services.
- Use APIs for synchronous queries and commands. Use Kafka for asynchronous events and independent consumers.
- Normalize external provider data at adapter boundaries.
- Deliver browser updates through authorized WebSocket subscriptions. Keep Kafka internal.
- Use Redis for fast access to latest state. Keep durable financial records in the appropriate service-owned database.
- Keep the AI agent focused on decision support. Business services own financial facts, portfolios, and orders.
- Keep real-money trading outside the initial product scope.
- Introduce infrastructure when it solves a demonstrated problem.
- Build a useful financial platform before adding AI.

## Architecture decisions to document

| ADR | Candidate decision |
|---|---|
| ADR-001 | Service boundaries |
| ADR-002 | Database per service |
| ADR-003 | Node.js for real-time market ingestion |
| ADR-004 | Kafka for real-time event distribution |
| ADR-005 | Normalize provider-specific payloads |
| ADR-006 | Redis for latest market state |
| ADR-007 | TimescaleDB for historical market data |
| ADR-008 | Gateway as the external entry point |
| ADR-009 | WebSocket layer between Kafka and browser |
| ADR-010 | FastAPI for the AI agent |
| ADR-011 | AI as decision support only |
| ADR-012 | Paper trading before real trading |
