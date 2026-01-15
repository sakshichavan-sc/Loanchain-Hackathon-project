const { ethers } = require("hardhat");

async function main() {
  console.log("🚀 Deploying LoanChain Smart Contract...\n");

  // Get deployer account
  const [deployer] = await ethers.getSigners();
  console.log("📍 Deployer address:", deployer.address);
  
  // Get balance
  const balance = await ethers.provider.getBalance(deployer.address);
  console.log("💰 Deployer balance:", ethers.formatEther(balance), "ETH/MATIC\n");

  // Deploy contract
  console.log("📦 Deploying LoanChain contract...");
  const LoanChain = await ethers.getContractFactory("LoanChain");
  const loanchain = await LoanChain.deploy();
  
  await loanchain.waitForDeployment();
  const contractAddress = await loanchain.getAddress();
  
  console.log("\n✅ LoanChain deployed successfully!");
  console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
  console.log("📝 Contract Address:", contractAddress);
  console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n");

  // Verify contract state
  const owner = await loanchain.owner();
  const isAuthorized = await loanchain.isAuthorized(deployer.address);
  const totalDocs = await loanchain.totalDocuments();
  
  console.log("📊 Contract State:");
  console.log("   Owner:", owner);
  console.log("   Deployer Authorized:", isAuthorized);
  console.log("   Total Documents:", totalDocs.toString());
  
  console.log("\n🔧 Next Steps:");
  console.log("   1. Copy the contract address above");
  console.log("   2. Update src/lib/web3Utils.ts with the address");
  console.log("   3. Verify on block explorer (optional):\n");
  console.log(`   npx hardhat verify --network <network> ${contractAddress}`);
  
  console.log("\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
  console.log("🎉 Deployment Complete!");
  console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n");
  
  return contractAddress;
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("❌ Deployment failed:", error);
    process.exit(1);
  });
