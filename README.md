# 🚀 ToTheMoon (THM) — Meme Coin on Ethereum Sepolia

[![Tests](https://img.shields.io/badge/tests-34%20passing-brightgreen)](./test/ToTheMoon.test.js)
[![Solidity](https://img.shields.io/badge/Solidity-0.8.24-blue)](https://soliditylang.org/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](./LICENSE)

A fully-featured ERC20 meme token deployed on Ethereum Sepolia testnet, built with Hardhat and OpenZeppelin. Includes on-chain branding via EIP-7572 `contractURI()`, a `TokenLock` contract for time-locked token custody, and multi-chain support (Sepolia, Polygon Amoy, Base).

---

## Token Details

| Property       | Value                                        |
|----------------|----------------------------------------------|
| **Name**       | ToTheMoon                                    |
| **Symbol**     | THM                                          |
| **Decimals**   | 18                                           |
| **Total Supply** | 1,000,000,000 THM (1 Billion, fixed forever) |
| **Standard**   | ERC-20                                       |
| **Network**    | Ethereum Sepolia Testnet                     |

---

## Deployment Info

### Ethereum Sepolia

| Field              | Value |
|--------------------|-------|
| **Contract Address** | `0xB3aEd731386B019B339351ED27c14C722cfc8489` |
| **Transaction Hash** | `0x02e73b53d1893d451e41c76e36098e6fa1ab0b3c4a061a020127dddfb2717d9e` |
| **Explorer Link**   | [View on Sepolia Etherscan](https://sepolia.etherscan.io/address/0xB3aEd731386B019B339351ED27c14C722cfc8489#code) |
| **Tx Explorer**     | [View Transaction](https://sepolia.etherscan.io/tx/0x02e73b53d1893d451e41c76e36098e6fa1ab0b3c4a061a020127dddfb2717d9e) |
| **Verified**        | ✅ Source code verified on Etherscan |

### Polygon Amoy

| Field              | Value |
|--------------------|-------|
| **Contract Address** | `0xB3aEd731386B019B339351ED27c14C722cfc8489` |
| **Transaction Hash** | `0x402c919b7dbe60199819a11fd497863ad4a4019648f26761d6ad6476c29c1dec` |
| **Explorer Link**   | [View on Amoy Polygonscan](https://amoy.polygonscan.com/address/0xB3aEd731386B019B339351ED27c14C722cfc8489) |
| **Tx Explorer**     | [View Transaction](https://amoy.polygonscan.com/tx/0x402c919b7dbe60199819a11fd497863ad4a4019648f26761d6ad6476c29c1dec) |
| **Verified**        | ✅ Source code verified on Polygonscan |

### TokenLock — Ethereum Sepolia

| Field              | Value |
|--------------------|-------|
| **Contract Address** | `0xc8D56213c02D430860DB32B7067a1438d8040598` |
| **Transaction Hash** | `0x5b57b4750625459749eaec95385b21cc7c10b3a2a470d5074e6815b9922b471d` |
| **Explorer Link**   | [View on Sepolia Etherscan](https://sepolia.etherscan.io/address/0xc8D56213c02D430860DB32B7067a1438d8040598#code) |
| **Locks Token**     | `0xB3aEd731386B019B339351ED27c14C722cfc8489` (THM) |
| **Unlock Time**     | Tue, 24 Nov 2026 08:20:12 GMT (180 days) |
| **Verified**        | ✅ Source code verified on Etherscan |

---

## Project Structure

```
.
├── contracts/
│   ├── ToTheMoon.sol        # ERC20 token + on-chain branding (contractURI)
│   └── TokenLock.sol        # Time-lock contract for ERC-20 tokens
├── scripts/
│   ├── deploy.js            # Deploy ToTheMoon (Sepolia / Base / Polygon)
│   └── deploy-lock.js       # Deploy TokenLock
├── test/
│   ├── ToTheMoon.test.js    # 16 unit tests for the token
│   └── TokenLock.test.js    # 18 unit tests for the lock
├── assets/
│   └── logo.svg             # Standalone THM token logo (crescent moon)
├── .env.example             # Template for environment variables
├── hardhat.config.js        # Sepolia, Base, Polygon Amoy + block explorers
├── package.json
└── README.md
```

---

## Step-by-Step Process

### 1. Prerequisites
- Node.js ≥ 18
- A wallet with Sepolia ETH (from a faucet)
- An Alchemy or Infura RPC URL for Sepolia
- An Etherscan API key (for contract verification)

### 2. Clone & Install
```bash
git clone <your-repo-url>
cd <repo-folder>
npm install
```

### 3. Configure Environment
```bash
cp .env.example .env
```
Edit `.env` and fill in:
```
PRIVATE_KEY=<your-wallet-private-key>
SEPOLIA_RPC_URL=https://sepolia.infura.io/v3/<your-project-id>
ETHERSCAN_API_KEY=<your-etherscan-api-key>
```
> ⚠️ **Never commit your `.env` file.** It is excluded via `.gitignore`.

### 4. Get Sepolia ETH
Use any of these faucets:
- [Alchemy Sepolia Faucet](https://sepoliafaucet.com/)
- [Infura Sepolia Faucet](https://www.infura.io/faucet/sepolia)
- [Chainlink Faucet](https://faucets.chain.link/sepolia)

### 5. Run Tests Locally
```bash
npx hardhat test
```
Expected: **34 passing** (16 token + 18 lock)

### 6. Deploy to Sepolia
```bash
npx hardhat run scripts/deploy.js --network sepolia
```
The script will:
1. Deploy the contract
2. Print the contract address, transaction hash, and explorer links
3. Automatically verify the contract on Etherscan (after 6 confirmations)

### 7. Verify Manually (if needed)
```bash
npx hardhat verify --network sepolia <CONTRACT_ADDRESS> <DEPLOYER_ADDRESS>
```

---

## Tools & Technologies Used

| Tool | Purpose | Why Chosen |
|------|---------|------------|
| **Hardhat** | Smart contract development framework | Industry standard; excellent plugin ecosystem, local network, testing, and verification support |
| **Solidity 0.8.24** | Smart contract language | Latest stable; built-in overflow checks, custom errors |
| **OpenZeppelin Contracts** | ERC20 base + Ownable + Burnable | Battle-tested, security-audited library — avoids reinventing secure primitives |
| **ethers.js v6** | Ethereum JS library | Most widely adopted, excellent TypeScript support |
| **dotenv** | Environment variable management | Keeps secrets out of source code |
| **Mocha + Chai** | Test framework + assertions | Bundled with Hardhat toolbox; familiar BDD syntax |
| **Etherscan** | Block explorer + contract verification | Gold standard for Ethereum; verified source = trust |

---

## Alternative Methods / Tools

| Category | This Project | Alternatives |
|----------|-------------|--------------|
| **Dev Framework** | Hardhat | Foundry (Rust-based, faster), Truffle (legacy), Remix IDE (browser) |
| **ERC20 Standard** | OpenZeppelin ERC20 | Manual implementation, Solmate (gas-optimized), Transmissions11's solmate |
| **Deployment** | Hardhat script | Foundry `forge create`, Remix deploy, Thirdweb SDK |
| **RPC Provider** | Infura / Alchemy | QuickNode, Ankr, public RPC endpoints |
| **Testnet** | Ethereum Sepolia | Base Sepolia, Polygon Amoy, BNB Testnet — all EVM-compatible |
| **Verification** | Etherscan plugin | Sourcify (decentralized), Blockscout |
| **Testing** | Mocha + Chai | Foundry fuzz tests (`forge test`), Waffle |

---

## Security Considerations

1. **Fixed Supply** — All tokens are minted once to the deployer in the constructor. No `mint()` function is exposed after deployment, so supply can never be inflated.

2. **No Backdoors** — The contract inherits only `ERC20`, `ERC20Burnable`, and `Ownable`. There are no privileged functions that could drain funds or pause transfers.

3. **Ownable** — The `Ownable` contract is included for completeness and future extensibility. After deployment, `renounceOwnership()` can be called to permanently remove all admin privileges and make the contract fully immutable.

4. **Burn Mechanics** — `burn()` and `burnFrom()` are user-controlled. No party can burn tokens they don't own or have explicit allowance for.

5. **OpenZeppelin Audited Base** — Uses OpenZeppelin v5.x contracts which are formally audited and widely used in production.

6. **Private Key Safety** — `PRIVATE_KEY` is loaded from `.env` and never hard-coded. `.gitignore` excludes `.env` from version control.

7. **Compiler Optimizer** — Enabled at 200 runs (balanced for deployment cost vs. call cost). No known optimizer-related security issues at this setting.

8. **Integer Overflow** — Solidity ≥ 0.8.0 reverts on overflow/underflow by default; no `SafeMath` needed.

9. **TokenLock Immutability** — `token`, `beneficiary`, and `unlockTime` are all `immutable`. Once deployed, the lock terms cannot be altered by anyone, including the deployer.

10. **On-chain Branding** — `contractURI()` is `pure` and returns fully self-contained base64 data URIs. No reliance on external servers or IPFS gateways that could go offline.

---

## Smart Contract Overview

**ToTheMoon.sol**
```solidity
contract ToTheMoon is ERC20, ERC20Burnable, Ownable {
    uint256 public constant TOTAL_SUPPLY = 1_000_000_000 * 10 ** 18;

    constructor(address initialOwner)
        ERC20("ToTheMoon", "THM")
        Ownable(initialOwner)
    {
        _mint(initialOwner, TOTAL_SUPPLY);
    }

    // EIP-7572: returns on-chain JSON metadata with embedded SVG logo
    function contractURI() public pure returns (string memory) { ... }
}
```

Key design decisions:
- `TOTAL_SUPPLY` is a `constant` — reduces storage costs and makes the cap explicit
- `initialOwner` as constructor param (not `msg.sender`) — testable and follows OZ v5 pattern
- Inherits `ERC20Burnable` — allows any holder to voluntarily reduce supply
- `contractURI()` (EIP-7572) — fully on-chain JSON + SVG logo via OpenZeppelin `Base64`, no external hosting

**TokenLock.sol**
```solidity
contract TokenLock {
    IERC20  public immutable token;
    address public immutable beneficiary;
    uint256 public immutable unlockTime;

    function lock(uint256 amount) external;      // deposit tokens (requires approve)
    function release() external;                 // withdraw after unlockTime (beneficiary only)
    function timeRemaining() external view returns (uint256);
}
```

Key design decisions:
- All state is `immutable` — set once at deploy, cannot be changed
- Anyone can top up the lock; only `beneficiary` can release
- Uses `SafeERC20` — handles non-standard ERC-20 return values safely
- Custom errors (`StillLocked`, `NotBeneficiary`, etc.) — gas-efficient over `require` strings

---

## NPM Scripts

```bash
# Testing
npm test                              # Run all 34 tests

# Deploy ToTheMoon
npm run deploy:sepolia                # Ethereum Sepolia
npm run deploy:base-sepolia           # Base Sepolia
npm run deploy:base                   # Base Mainnet

# Deploy TokenLock (set TOKEN_ADDRESS in .env first)
npm run deploy:lock:sepolia           # Ethereum Sepolia
npm run deploy:lock:base-sepolia      # Base Sepolia
npm run deploy:lock:base              # Base Mainnet
```

---

## License

MIT
