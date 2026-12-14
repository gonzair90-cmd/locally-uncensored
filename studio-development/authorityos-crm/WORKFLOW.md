# AuthorityOS CRM workflow

Fictional workflow reference; no customer, vendor, cost, account, or deployment data.

```mermaid
flowchart LR
  I[Client intake] --> Q[Price and draft quote]
  Q --> A{Approved and accepted?}
  A -->|Yes| J[Link to an existing matching job]
  J --> R{Current artwork reviewed?}
  R -->|Yes| S[Select unique samples]
  S --> P[Draft supplier PO]
  P --> X{External placement confirmed?}
  X -->|Yes| D[Record receipts against jobs]
  D --> M{Missing items?}
  M -->|Yes| F[Prepare follow-up]
  F --> H{Exact message reviewed?}
  H -->|Yes| G[Copy to existing email thread]
  M -->|No| C[Close follow-up]
```

Quote acceptance, artwork, ordering, and production are separate gates. A recommendation does not send a message or place an order. Keep operational documents, prices, and credentials in private storage.
