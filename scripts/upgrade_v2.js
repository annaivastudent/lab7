const { ethers, upgrades } = require("hardhat");
const fs = require("fs");

async function main() {
  const [deployer] = await ethers.getSigners();

  const data = JSON.parse(fs.readFileSync("deployed.json", "utf8"));
  const proxyAddress = data.proxy;
  console.log("Upgrading proxy at:", proxyAddress);

  const ERC20V1 = await ethers.getContractFactory("ERC20V1");
  await upgrades.forceImport(proxyAddress, ERC20V1, { kind: "uups" });
  console.log("Proxy imported");

  const v1 = await ethers.getContractAt("ERC20V1", proxyAddress);
  const balBefore = await v1.balanceOf(deployer.address);
  console.log("Balance BEFORE upgrade:", ethers.formatEther(balBefore), "MTK");

  const ERC20V2 = await ethers.getContractFactory("ERC20V2");
  const upgraded = await upgrades.upgradeProxy(proxyAddress, ERC20V2, {
    kind: "uups",
    unsafeAllow: ["missing-initializer-call"],
    timeout: 120000,
    pollingInterval: 5000,
  });
  await upgraded.waitForDeployment();

  const newImpl = await upgrades.erc1967.getImplementationAddress(proxyAddress);
  console.log("New implementation V2:", newImpl);

  const v2 = await ethers.getContractAt("ERC20V2", proxyAddress);
  console.log("version():", await v2.version());

  const balAfter = await v2.balanceOf(deployer.address);
  console.log("Balance AFTER upgrade:", ethers.formatEther(balAfter), "MTK");
  console.log("Balances match:", balBefore === balAfter);
}

main().catch((err) => { console.error(err); process.exit(1); });