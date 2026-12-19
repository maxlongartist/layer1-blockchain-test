# Layer1 Token Demo

A small local Ethereum-compatible project built with Hardhat. It contains an ERC-20-style token, a deployment script, a six-case test suite and a static browser dashboard that reads token data and sends transfers through MetaMask.

## What is included

- **`SimpleToken`**: fixed 1,000,000 L1T supply minted to the deployer, with `transfer`, `approve`, `transferFrom`, `Transfer` and `Approval` events, and balance/allowance checks.
- **Deployment script**: deploys the token on the local Hardhat network.
- **Test suite**: 6 Hardhat tests covering supply, transfers, events, approvals, delegated transfers and failure cases.
- **Dashboard**: a single `index.html` page that connects to MetaMask, displays token information and sends transfers.
- **CI**: GitHub Actions runs `npm test` on Node.js 20.

This is a compact learning demo, not a production token or a full ERC-20 implementation.

## Requirements

- Node.js 18 or newer (CI uses Node.js 20)
- npm
- MetaMask (only for the browser dashboard)

## Quick start

```bash
npm install
npm test
```

To run the local chain and dashboard:

```bash
npx hardhat node
```

In a second terminal:

```bash
npx hardhat run scripts/deploy.js --network localhost
python3 -m http.server 3000
```

Open `http://localhost:3000`, add the local network in MetaMask (`http://127.0.0.1:8545`, chain ID 1337, currency ETH) and connect an account funded by the local node. If the deployed address differs, update `tokenAddress` in `index.html`.

## Tests

```bash
npm test
```

The suite in `test/simpleToken.test.js` checks:

- initial supply, name, symbol and decimals
- transfers and the emitted `Transfer` event
- rejection of transfers above the sender balance
- approvals and the emitted `Approval` event
- `transferFrom` by an approved spender
- rejection of `transferFrom` above the allowance

## Project layout

```
contracts/SimpleToken.sol   Token contract
scripts/deploy.js           Local deployment script
test/                       Hardhat tests
index.html                  Static MetaMask dashboard
hardhat.config.js           Hardhat configuration
```

## License

MIT
