const { ethers } = require("ethers");
const deployments = require("../deployments/addresses.json");

async function main() {
  const rpcUrl = process.env.SEPOLIA_RPC_URL;

  if (!rpcUrl) {
    throw new Error(
      "SEPOLIA_RPC_URL is not configured."
    );
  }

  const provider = new ethers.JsonRpcProvider(rpcUrl);

  const network = await provider.getNetwork();
  const chainId = network.chainId.toString();

  console.log("=================================");
  console.log("       ESCROW CONTRACT CHECK      ");
  console.log("=================================");

  console.log("RPC: Sepolia");
  console.log("Chain ID:", chainId);

  const deployment = deployments[chainId];

  if (!deployment) {
    throw new Error(
      `No deployment found for chain ID ${chainId}`
    );
  }

  const address = deployment.escrow;

  console.log("Escrow Address:", address);

  const code = await provider.getCode(address);

  if (code === "0x") {
    throw new Error(
      "No contract found at the configured Escrow address."
    );
  }

  console.log("Contract deployed: YES");

  const escrowAbi = [
    "function arbiter() view returns (address)",
    "function nextOrderId() view returns (uint256)",
    "function getContractBalance() view returns (uint256)"
  ];

  const escrow = new ethers.Contract(
    address,
    escrowAbi,
    provider
  );

  const arbiter = await escrow.arbiter();
  const nextOrderId = await escrow.nextOrderId();
  const balance = await escrow.getContractBalance();

  console.log("---------------------------------");
  console.log("Arbiter:", arbiter);
  console.log("Next Order ID:", nextOrderId.toString());
  console.log(
    "Contract Balance:",
    ethers.formatEther(balance),
    "ETH"
  );
  console.log("---------------------------------");

  console.log("Escrow contract check: PASSED");
}

main().catch((error) => {
  console.error("Escrow contract check failed:");
  console.error(error);
  process.exit(1);
});