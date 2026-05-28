const { ethers, network, run } = require("hardhat");

const EXPLORER_URLS = {
  mainnet: "https://etherscan.io",
  sepolia: "https://sepolia.etherscan.io",
  base: "https://basescan.org",
  baseSepolia: "https://sepolia.basescan.org",
  polygonAmoy: "https://amoy.polygonscan.com",
};

function explorerUrl() {
  return EXPLORER_URLS[network.name] || "https://etherscan.io";
}

async function main() {
  console.log("========================================");
  console.log("  ToTheMoon (THM) — Deployment Script  ");
  console.log("========================================\n");

  // --- Signers ---
  const [deployer] = await ethers.getSigners();
  console.log(`Network      : ${network.name}`);
  console.log(`Deployer     : ${deployer.address}`);

  const balance = await ethers.provider.getBalance(deployer.address);
  console.log(`Balance      : ${ethers.formatEther(balance)} ETH\n`);

  if (balance === 0n) {
    throw new Error(
      "Deployer wallet has 0 ETH. Fund it from a faucet before deploying."
    );
  }

  // --- Deploy ---
  console.log("Deploying ToTheMoon contract...");
  const ToTheMoon = await ethers.getContractFactory("ToTheMoon");
  const token = await ToTheMoon.deploy(deployer.address);
  await token.waitForDeployment();

  const contractAddress = await token.getAddress();
  const deployTx = token.deploymentTransaction();
  const base = explorerUrl();

  console.log("\n✅ Deployment successful!");
  console.log("----------------------------------------");
  console.log(`Contract Address : ${contractAddress}`);
  console.log(`Transaction Hash : ${deployTx.hash}`);
  console.log(`Explorer Link    : ${base}/address/${contractAddress}`);
  console.log(`Tx Explorer      : ${base}/tx/${deployTx.hash}`);
  console.log("----------------------------------------\n");

  // --- Verify (only on live networks) ---
  if (network.name !== "hardhat" && network.name !== "localhost") {
    console.log("Waiting 6 block confirmations before verifying...");
    await deployTx.wait(6);

    try {
      await run("verify:verify", {
        address: contractAddress,
        constructorArguments: [deployer.address],
      });
      console.log("✅ Contract verified!");
    } catch (err) {
      if (err.message.toLowerCase().includes("already verified")) {
        console.log("ℹ️  Contract already verified.");
      } else {
        console.warn("⚠️  Verification failed:", err.message);
      }
    }
  }

  // --- Token Info ---
  const name = await token.name();
  const symbol = await token.symbol();
  const decimals = await token.decimals();
  const totalSupply = await token.totalSupply();
  const contractURI = await token.contractURI();

  console.log("Token Details:");
  console.log(`  Name         : ${name}`);
  console.log(`  Symbol       : ${symbol}`);
  console.log(`  Decimals     : ${decimals}`);
  console.log(
    `  Total Supply : ${ethers.formatUnits(totalSupply, decimals)} ${symbol}`
  );
  console.log(`  contractURI  : ${contractURI.substring(0, 80)}...`);
  console.log("\nDone. 🚀");
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
