import { network } from "hardhat";

async function main() {
  const conn = await network.connect();
  const ethers = conn.ethers;

  console.log("Deploying Anti-Scalping Ticket system contract...");

  const TicketFactory = await ethers.getContractFactory("AntiScalpingTicketing");
  const contract = await TicketFactory.deploy();

  await contract.waitForDeployment();

  console.log("=========================================================");
  console.log(`Ticket Contract deployed to: ${contract.target}`); // Ethers v6 standard (.target)
  console.log("=========================================================");
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});