# Forex Trader

Forex Trader is a real-time foreign-exchange dashboard. It streams market ticks into an Angular client, displays current prices in a watchlist and ticker table, and plots historical and live prices as candlesticks. Users can choose the chart instrument and timeframe.

## Features

- Live forex prices delivered from Finnhub through the application server.
- Socket.IO rooms for routing ticks to clients that joined a currency pair.
- NgRx-managed quote, chart, loading, and selection state.
- Historical candle retrieval from MongoDB, with aggregation into selectable intervals.
- Lightweight Charts candlestick visualization.
- Shared TypeScript models for ticks, candles, and room-join payloads.

The server's upstream Finnhub subscription is currently configured for EUR/USD, GBP/USD, and USD/JPY. The seed script generates sample historical candles for local/demo data; it does not fetch historical prices from Finnhub.

## Data Flow

```mermaid
flowchart LR
  Finnhub[Finnhub WebSocket] --> Server[Express and Socket.IO server]
  Server -->|minute OHLC upsert| Mongo[(MongoDB)]
  Server -->|live tick by pair| Client[Angular client]
  Client -->|join or leave pair| Server
  Client -->|GET historical candles| Server
  Server -->|read and aggregate candles| Mongo
  Server -->|candle response| Client
  Client --> Store[NgRx store]
  Store --> UI[Watchlist, ticker table, chart]
```

Live messages are normalized to the shared `ForexTick` shape. The server updates the current one-minute candle in MongoDB and publishes the tick to the matching Socket.IO room. On the client, NgRx effects handle WebSocket and HTTP interactions; reducers store the latest tick per symbol and the candle collection. Selectors provide data to the dashboard components. Historical candles are loaded through the REST API and aggregated from stored one-minute data for larger timeframes.

## Technology Stack

- **Client:** Angular 21, TypeScript, NgRx Store and Effects, RxJS, Zone.js, Tailwind CSS, Lightweight Charts
- **Server:** Node.js, TypeScript, Express, Socket.IO, WebSockets, Mongoose
- **Data and market feed:** MongoDB, Finnhub WebSocket API
- **Shared contracts:** TypeScript interfaces in `shared/`

## Workspace Layout

- `forex-client/` — Angular application and client-side state management
- `forex-server/` — API, market-data connection, Socket.IO transport, and candle persistence
- `shared/` — TypeScript models shared by client and server

## Screenshots

![ForexTrader Dashboard](assets/NsForex-Live.png)