const hre = require("hardhat");

async function main() {
  const supplyChainV2 = await hre.ethers.deployContract("SupplyChainV2");
  await supplyChainV2.waitForDeployment();
  console.log(`SupplyChainV2 contract deployed to: ${supplyChainV2.target}`);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});