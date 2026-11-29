# Template: feature and module documentation

Not session files: kept up to date, never deleted with the session. Write from
the code: real routes, type names and defaults. Omit any section with nothing
real to say. No introductions, restated headings, promotional adjectives or
generic bullets; every line must be actionable. Never write a real secret.

## `docs/<capability>.md`

````markdown
# Orders

One or two sentences: what it does and who uses it.

## Endpoints

| Method | Route | Auth | Purpose |
| --- | --- | --- | --- |
| POST | `/orders` | Bearer, role `customer` | Create an order |

## `POST /orders`

Request: `{ "customerId": "3f2c...", "lines": [{ "sku": "BK-001", "quantity": 2 }] }`
Response `201`: `{ "id": "9a1b...", "total": 25.9, "status": "Pending" }`

| Status | Error | When |
| --- | --- | --- |
| 400 | `orders.empty` | `lines` is empty |
| 409 | `orders.out_of_stock` | A line exceeds stock |

## Configuration

| Name | Kind | Default | Example | Required |
| --- | --- | --- | --- | --- |
| `ConnectionStrings__Orders` | secret | none | `Host=db;...` | yes |
| `Orders__MaxLines` | env var | `50` | `100` | no |
| `Orders:EnableReservations` | feature flag | `false` | `true` | no |

## Flow

```mermaid
sequenceDiagram
    Client->>API: POST /orders
    API->>CreateOrderHandler: command
    CreateOrderHandler->>OrderRepository: save
    API-->>Client: 201
```

## Modules

Links to `docs/modules/<module>.md`.
````

## `docs/modules/<module>.md`

````markdown
# Stock reservation

**Responsibility:** What it owns.
**Depends on:** Ports and modules it uses.
**Used by:** Callers.
**Rules:** Invariants it enforces, with defaults (for example expiry `Orders__ReservationMinutes`, default `15`).

```mermaid
stateDiagram-v2
    [*] --> Reserved
    Reserved --> Confirmed: order paid
    Reserved --> Expired: timeout
```
````
