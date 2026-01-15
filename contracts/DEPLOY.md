# 🚀 LoanChain Smart Contract Deployment Guide

## Quick Start

### 1. Setup
```bash
cd contracts
npm install
```

### 2. Configure Environment
```bash
cp .env.example .env
```

Edit `.env` and add your private key:
```
PRIVATE_KEY=your_wallet_private_key_without_0x
```

### 3. Get Test Tokens

**For Polygon Amoy (Recommended):**
- Faucet: https://faucet.polygon.technology/

**For Sepolia:**
- Faucet: https://sepoliafaucet.com/

### 4. Deploy

**Local Testing:**
```bash
# Terminal 1: Start local node
npm run node

# Terminal 2: Deploy
npm run deploy:local
```

**Polygon Amoy Testnet (Recommended):**
```bash
npm run deploy:amoy
```

**Sepolia Testnet:**
```bash
npm run deploy:sepolia
```

### 5. Update Frontend

After deployment, copy the contract address and update:
```typescript
// src/lib/web3Utils.ts
export const CONTRACT_ADDRESS = "0x...your_deployed_address";
```

## Contract Functions

| Function | Description | Gas |
|----------|-------------|-----|
| `storeDocument(hash, type, id)` | Store document hash | ~80,000 |
| `verifyDocument(hash)` | Verify document (view) | Free |
| `isDocumentRegistered(hash)` | Quick check | Free |
| `authorizeInstitution(addr)` | Add institution | ~45,000 |
| `revokeInstitution(addr)` | Remove institution | ~30,000 |

## Networks

| Network | Chain ID | Explorer |
|---------|----------|----------|
| Polygon Amoy | 80002 | https://amoy.polygonscan.com |
| Sepolia | 11155111 | https://sepolia.etherscan.io |
| Polygon | 137 | https://polygonscan.com |

## Verify Contract

```bash
npx hardhat verify --network amoy YOUR_CONTRACT_ADDRESS
```
