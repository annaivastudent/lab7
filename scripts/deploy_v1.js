const { ethers, upgrades } = require("hardhat");
const RECIPIENT = "0x3f7Bf42c163569727C2c132399a642De299dD7D8";

async function main() {
  const [deployer] = await ethers.getSigners();
  console.log("Deploying with:", deployer.address);

  const ERC20V1 = await ethers.getContractFactory("ERC20V1");
  const proxy = await upgrades.deployProxy(
    ERC20V1,
    ["MyToken", "MTK", deployer.address],
    { kind: "uups", initializer: "initialize" }
  );
  await proxy.waitForDeployment();

  const proxyAddress = await proxy.getAddress();
  console.log("Proxy deployed to:", proxyAddress);

  const implAddress = await upgrades.erc1967.getImplementationAddress(proxyAddress);
  console.log("Implementation V1:", implAddress);

  // Mint 1000 tokens
  const tx1 = await proxy.mint(deployer.address, ethers.parseEther("1000"));
  await tx1.wait();
  console.log("Minted 1000 MTK to deployer");

  // Transfer 250 tokens to second account
  const tx2 = await proxy.transfer(RECIPIENT, ethers.parseEther("250"));
  await tx2.wait();
  console.log("Transferred 250 MTK to:", RECIPIENT);

  console.log("Deployer balance:", ethers.formatEther(await proxy.balanceOf(deployer.address)), "MTK");
  console.log("Recipient balance:", ethers.formatEther(await proxy.balanceOf(RECIPIENT)), "MTK");
}

main().catch((err) => { console.error(err); process.exit(1); });