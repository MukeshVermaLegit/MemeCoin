const { ethers, network, run } = require("hardhat");

const EXPLORER_URLS = {
  mainnet:     "https://etherscan.io",
  sepolia:     "https://sepolia.etherscan.io",
  base:        "https://basescan.org",
  baseSepolia: "https://sepolia.basescan.org",
};

/**
 * Deploy the TokenLock contract.
 *
 * Required env vars (or edit the constants below):
 *   TOKEN_ADDRESS   — deployed ToTheMoon contract address
 *   LOCK_BENEFICIARY — address that can release after the lock expires
 *   LOCK_DURATION_DAYS — how many days to lock (default: 180)
 */
async function main() {
  console.log("========================================");
  console.log("  TokenLock — Deployment Script        ");
  console.log("========================================\n");

  const [deployer] = await ethers.getSigners();
  const base = EXPLORER_URLS[network.name] || "https://etherscan.io";

  console.log(`Network     : ${network.name}`);
  console.log(`Deployer    : ${deployer.address}\n`);

  // ── Config ────────────────────────────────────────────────────────────────
  const tokenAddress  = process.env.TOKEN_ADDRESS;
  const beneficiary   = process.env.LOCK_BENEFICIARY || deployer.address;
  const durationDays  = Number(process.env.LOCK_DURATION_DAYS || "180");
  const durationSecs  = BigInt(durationDays * 86400);

  if (!tokenAddress) {
    throw new Error(
      "Set TOKEN_ADDRESS in .env to the deployed ToTheMoon contract address."
    );
  }

  console.log(`Token       : ${tokenAddress}`);
  console.log(`Beneficiary : ${beneficiary}`);
  console.log(`Lock period : ${durationDays} days\n`);

  // ── Deploy ────────────────────────────────────────────────────────────────
  console.log("Deploying TokenLock...");
  const TokenLock = await ethers.getContractFactory("TokenLock");
  const lock = await TokenLock.deploy(tokenAddress, beneficiary, durationSecs);
  await lock.waitForDeployment();

  const lockAddress = await lock.getAddress();
  const deployTx    = lock.deploymentTransaction();
  const unlockTime  = await lock.unlockTime();
  const unlockDate  = new Date(Number(unlockTime) * 1000).toUTCString();

  console.log("\n✅ TokenLock deployed!");
  console.log("----------------------------------------");
  console.log(`Lock Address  : ${lockAddress}`);
  console.log(`Tx Hash       : ${deployTx.hash}`);
  console.log(`Explorer      : ${base}/address/${lockAddress}`);
  console.log(`Unlock Time   : ${unlockDate}`);
  console.log("----------------------------------------\n");

  // ── Verify ────────────────────────────────────────────────────────────────
  if (network.name !== "hardhat" && network.name !== "localhost") {
    console.log("Waiting 6 block confirmations before verifying...");
    await deployTx.wait(6);

    try {
      await run("verify:verify", {
        address: lockAddress,
        constructorArguments: [tokenAddress, beneficiary, durationSecs],
      });
      console.log("✅ Contract verified!");
    } catch (err) {
      if (err.message.toLowerCase().includes("already verified")) {
        console.log("ℹ️  Already verified.");
      } else {
        console.warn("⚠️  Verification failed:", err.message);
      }
    }
  }

  console.log("\nNext steps:");
  console.log(`  1. Approve: token.approve("${lockAddress}", amount)`);
  console.log(`  2. Lock:    lock.lock(amount)`);
  console.log(`  3. Wait until: ${unlockDate}`);
  console.log(`  4. Release: lock.release()  (call from ${beneficiary})`);
  console.log("\nDone. 🔒");
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
