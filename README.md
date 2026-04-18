# ERC20 Upgradable Contract

## Overview

This project demonstrates deploying an upgradeable ERC20 token using the **UUPS (Universal Upgradeable Proxy Standard)** pattern. The proxy contract delegates all calls to the current implementation, while state (balances, allowances) is stored in the proxy's storage — surviving upgrades unchanged.

```
User (MetaMask)  →  Proxy (ERC1967)  →  ERC20V1 / ERC20V2
                         ↕
                    Storage (balances, etc.)
```

---

## Deployed Contracts (Sepolia)

| Contract | Address |
|---|---|
| **Proxy (ERC1967)** | `0x874aA7BE4771709e0D793FC8c5B11344f9811Ec5` |
| **Implementation V1** | `0x0EA3A55B109915B7e516EE68395A9864f2DaA97d` |
| **Implementation V2** | `0x18b28C4b367eb6C1224B00CBb8D8AC6FE28ecFEe` |
| Deployer (Owner) | `0x13ae932E92b1646D4f92041eBaB72c0cef248876` |
| Recipient (Account 2) | `0x3f7Bf42c163569727C2c132399a642De299dD7D8` |

Token: **MyToken (MTK)**

---

## Project Structure

```
erc20-lab2/
├── contracts/
│   ├── ERC20V1.sol        ← V1 implementation
│   └── ERC20V2.sol        ← V2 implementation (adds version())
├── scripts/
│   ├── deploy_v1.js       ← deploy proxy + V1, mint, transfer
│   └── upgrade_v2.js      ← upgrade proxy to V2, validate
├── hardhat.config.js
├── .env                   ← PRIVATE_KEY, SEPOLIA_RPC_URL, ETHERSCAN_API_KEY
└── package.json
```

---

## Setup

```bash
mkdir erc20-lab2 && cd erc20-lab2
npm init -y
npm install --save-dev hardhat@2.28.0 @nomicfoundation/hardhat-toolbox@5.0.0 @openzeppelin/hardhat-upgrades@3.9.1
npm install @openzeppelin/contracts-upgradeable@5.3.0 dotenv@16.5.0
npx hardhat init
```

Create `.env`:

```env
PRIVATE_KEY=your_64_char_private_key_without_0x
SEPOLIA_RPC_URL=https://eth-sepolia.g.alchemy.com/v2/YOUR_ALCHEMY_KEY
ETHERSCAN_API_KEY=your_etherscan_api_key
```

`hardhat.config.js`:

```js
require("@nomicfoundation/hardhat-toolbox");
require("@openzeppelin/hardhat-upgrades");
require("dotenv").config();

module.exports = {
  solidity: "0.8.22",
  networks: {
    sepolia: {
      url: process.env.SEPOLIA_RPC_URL,
      accounts: [process.env.PRIVATE_KEY],
    },
  },
  etherscan: {
    apiKey: process.env.ETHERSCAN_API_KEY,
  },
  sourcify: { enabled: false },
};
```

---

## Contracts

### ERC20V1

Upgradeable ERC20 with `mint` and `burn`. Upgrade authorization restricted to owner via `_authorizeUpgrade`.

```solidity
function initialize(string memory name_, string memory symbol_, address initialOwner) public initializer
function mint(address to, uint256 amount) public onlyOwner
function burn(uint256 amount) public
```

### ERC20V2

Extends V1 — storage layout identical, new variables appended only.

```solidity
function version() public pure returns (string memory)   // returns "V2"
function initializeV2(uint256 _maxSupply) public reinitializer(2)
function setMaxSupply(uint256 _maxSupply) external onlyOwner
uint256 public maxSupply
```

---

## Deployment

### Step 1 — Compile

```bash
npx hardhat compile
```

### Step 2 — Deploy V1 + Proxy

```bash
npx hardhat run scripts/deploy_v1.js --network sepolia
```

Expected output:

```
Deploying with: 0x13ae932E92b1646D4f92041eBaB72c0cef248876
Proxy deployed to: 0x874aA7BE4771709e0D793FC8c5B11344f9811Ec5
Implementation V1: 0x0EA3A55B109915B7e516EE68395A9864f2DaA97d
Minted 1000 MTK to deployer
Transferred 250 MTK to: 0x3f7Bf42c163569727C2c132399a642De299dD7D8
Deployer balance: 750.0 MTK
Recipient balance: 250.0 MTK
```

Save the proxy address to `deployed.json`:

```json
{ "proxy": "0x874aA7BE4771709e0D793FC8c5B11344f9811Ec5" }
```

### Step 3 — Upgrade to V2

```bash
npx hardhat run scripts/upgrade_v2.js --network sepolia
```

Expected output:

```
Upgrading proxy at: 0x874aA7BE4771709e0D793FC8c5B11344f9811Ec5
Balance BEFORE upgrade: 750.0 MTK
New implementation V2: 0x18b28C4b367eb6C1224B00CBb8D8AC6FE28ecFEe
version(): V2
Balance AFTER upgrade: 750.0 MTK
Balances match: true
```

### Step 4 — Verify on Etherscan

```bash
npx hardhat verify --network sepolia 0x0EA3A55B109915B7e516EE68395A9864f2DaA97d
npx hardhat verify --network sepolia 0x18b28C4b367eb6C1224B00CBb8D8AC6FE28ecFEe
```

---

## Validation Results

| Check | Result |
|---|---|
| Mint 1000 MTK on V1 proxy
| Transfer 250 MTK to Account 2
| Upgrade transaction confirmed
| `version()` returns `"V2"`
| Deployer balance after upgrade | 750.0 MTK |
| Recipient balance after upgrade | 250.0 MTK |
| Balances preserved |`true` |
| Both contracts verified on Etherscan

---

## Explorer Links

- [Proxy on Etherscan](https://sepolia.etherscan.io/address/0x874aA7BE4771709e0D793FC8c5B11344f9811Ec5)
- [Implementation V1](https://sepolia.etherscan.io/address/0x0EA3A55B109915B7e516EE68395A9864f2DaA97d#code)
- [Implementation V2](https://sepolia.etherscan.io/address/0x18b28C4b367eb6C1224B00CBb8D8AC6FE28ecFEe#code)

---

## Tech Stack

- Solidity `0.8.22`
- Hardhat `2.28.0`
- OpenZeppelin Contracts Upgradeable `5.3.0`
- @openzeppelin/hardhat-upgrades `3.9.1`
- Sepolia Testnet