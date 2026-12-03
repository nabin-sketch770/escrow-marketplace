import "dotenv/config";
import { network } from "hardhat";
import fs from "fs";
import path from "path";

const { ethers } = await network.connect();

const Escrow = await ethers.getContractFactory("Escrow");

const arbiterAddress = process.env.ARBITER_ADDRESS;

console.log("Arbiter address:", arbiterAddress);

if (!arbiterAddress) {
  throw new Error("ARBITER_ADDRESS is not set in .env");
}

const escrow = await Escrow.deploy(arbiterAddress);

await escrow.waitForDeployment();

const escrowAddress = await escrow.getAddress();

console.log("Escrow deployed to:", escrowAddress);

// Get current network / chain ID
const networkInfo = await ethers.provider.getNetwork();
const chainId = networkInfo.chainId.toString();

// Deployment data
const deploymentData = {
  network: networkInfo.name,
  escrow: escrowAddress,
};

// deployments folder
const deploymentsDir = path.join(process.cwd(), "deployments");

// Create folder if it doesn't exist
if (!fs.existsSync(deploymentsDir)) {
  fs.mkdirSync(deploymentsDir, { recursive: true });
}

// addresses.json path
const addressesPath = path.join(
  deploymentsDir,
  "addresses.json"
);

// Read existing addresses.json if it exists
let deployments = {};

if (fs.existsSync(addressesPath)) {
  deployments = JSON.parse(
    fs.readFileSync(addressesPath, "utf8")
  );
}

// Update current chain
deployments[chainId] = deploymentData;

// Save
fs.writeFileSync(
  addressesPath,
  JSON.stringify(deployments, null, 2)
);

console.log("Deployment address saved to:");
console.log(addressesPath);

console.log("Chain ID:", chainId);
console.log("Escrow:", escrowAddress);