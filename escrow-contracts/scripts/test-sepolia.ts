import { network } from "hardhat";

const { ethers } = await network.connect();

const blockNumber = await ethers.provider.getBlockNumber();

console.log("Connected to Sepolia!");
console.log("Current block number:", blockNumber);