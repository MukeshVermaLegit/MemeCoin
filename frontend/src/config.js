import { createConfig, http } from 'wagmi'
import { sepolia } from 'wagmi/chains'
import { injected } from 'wagmi/connectors'

// ── Contract addresses (Sepolia) ────────────────────────────────────────────
export const THM_ADDRESS  = '0xB3aEd731386B019B339351ED27c14C722cfc8489'
export const LOCK_ADDRESS = '0xc8D56213c02D430860DB32B7067a1438d8040598'
export const EXPLORER_BASE = 'https://sepolia.etherscan.io'

// ── Wagmi config ────────────────────────────────────────────────────────────
export const wagmiConfig = createConfig({
  chains: [sepolia],
  connectors: [injected()],
  transports: {
    [sepolia.id]: http(),
  },
})

// ── ToTheMoon ABI (minimal) ─────────────────────────────────────────────────
export const THM_ABI = [
  { name: 'name',         type: 'function', stateMutability: 'view',        inputs: [],                                                                                  outputs: [{ type: 'string'  }] },
  { name: 'symbol',       type: 'function', stateMutability: 'view',        inputs: [],                                                                                  outputs: [{ type: 'string'  }] },
  { name: 'decimals',     type: 'function', stateMutability: 'view',        inputs: [],                                                                                  outputs: [{ type: 'uint8'   }] },
  { name: 'totalSupply',  type: 'function', stateMutability: 'view',        inputs: [],                                                                                  outputs: [{ type: 'uint256' }] },
  { name: 'TOTAL_SUPPLY', type: 'function', stateMutability: 'view',        inputs: [],                                                                                  outputs: [{ type: 'uint256' }] },
  { name: 'balanceOf',    type: 'function', stateMutability: 'view',        inputs: [{ name: 'account', type: 'address' }],                                             outputs: [{ type: 'uint256' }] },
  { name: 'allowance',    type: 'function', stateMutability: 'view',        inputs: [{ name: 'owner', type: 'address' }, { name: 'spender', type: 'address' }],         outputs: [{ type: 'uint256' }] },
  { name: 'burn',         type: 'function', stateMutability: 'nonpayable',  inputs: [{ name: 'value', type: 'uint256' }],                                               outputs: [] },
  { name: 'approve',      type: 'function', stateMutability: 'nonpayable',  inputs: [{ name: 'spender', type: 'address' }, { name: 'value', type: 'uint256' }],         outputs: [{ type: 'bool'    }] },
]

// ── TokenLock ABI (minimal) ─────────────────────────────────────────────────
export const LOCK_ABI = [
  { name: 'beneficiary',   type: 'function', stateMutability: 'view',       inputs: [],                                   outputs: [{ type: 'address' }] },
  { name: 'unlockTime',    type: 'function', stateMutability: 'view',       inputs: [],                                   outputs: [{ type: 'uint256' }] },
  { name: 'timeRemaining', type: 'function', stateMutability: 'view',       inputs: [],                                   outputs: [{ type: 'uint256' }] },
  { name: 'token',         type: 'function', stateMutability: 'view',       inputs: [],                                   outputs: [{ type: 'address' }] },
  { name: 'lock',          type: 'function', stateMutability: 'nonpayable', inputs: [{ name: 'amount', type: 'uint256' }], outputs: [] },
  { name: 'release',       type: 'function', stateMutability: 'nonpayable', inputs: [],                                   outputs: [] },
]
