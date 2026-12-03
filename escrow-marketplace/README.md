# EscrowMarket — E-commerce Escrow DApp Frontend

Frontend-only Next.js + React + TypeScript + Tailwind CSS marketplace UI. No Solidity, ethers.js, wagmi, viem, Web3.js, wallet provider, ABI, backend, or blockchain transaction implementation is included.

## Run

```bash
npm install
npm run dev
```

## Architecture

- `app/` — pages and route-level UI
- `components/` — reusable UI, product, wallet, escrow, checkout and order components
- `lib/mock-data.ts` — local mock products/orders
- `types/` — frontend domain types

## Future blockchain integration points

The current UI intentionally uses mock wallet/order state. When ready, add a thin integration layer around the existing UI:

```ts
// TODO: Connect with ethers.js
// TODO: Call escrow smart contract
// TODO: Send transaction
// TODO: Read blockchain state
```

Suggested future flow:

`Next.js UI → ethers.js → MetaMask BrowserProvider → Signer → Escrow Contract → Network`

Keep cart/customer form state off-chain unless your product requirements specifically require otherwise. Persist blockchain-derived order/escrow state from contract reads/events rather than duplicating it as a source of truth in the UI.
