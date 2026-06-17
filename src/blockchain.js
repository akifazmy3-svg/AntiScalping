// Import Ethers v6 directly from a secure browser-ready CDN
import { ethers } from "https://cdnjs.cloudflare.com/ajax/libs/ethers/6.7.0/ethers.min.js";
import { CONTRACT_ADDRESS, CONTRACT_ABI } from "./config/contract.js";

/**
 * Request connection to the user's MetaMask wallet.
 * @returns {Promise<string>} The connected wallet address.
 */
export async function connectWallet() {
  if (!window.ethereum) {
    throw new Error("MetaMask is not installed. Please install it to interact with the system.");
  }

  // Request account access from MetaMask
  const accounts = await window.ethereum.request({ method: "eth_requestAccounts" });
  return accounts[0]; // Returns the active wallet address
}

/**
 * Internal helper to initialize an Ethers.js BrowserProvider and Contract instance.
 */
async function getContractInstance() {
  if (!window.ethereum) throw new Error("MetaMask not found");

  // Create provider and signer instances using Ethers.js v6 standards
  const provider = new ethers.BrowserProvider(window.ethereum);
  const signer = await provider.getSigner();

  // Return a contract instance bound to the signer for write actions
  return new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, signer);
}

/**
 * Mint a new ticket (Administrative action)
 * @param {string} to - Recipient wallet address
 * @param {number} eventId - Unique ID for the event
 * @param {string} priceInEth - Original ticket price in Ether (e.g., "0.1")
 */
export async function mintTicket(to, eventId, priceInEth) {
  const contract = await getContractInstance();
  const priceWei = ethers.parseEther(priceInEth);

  const tx = await contract.mintTicket(to, eventId, priceWei);
  console.log("Minting transaction submitted:", tx.hash);
  
  const receipt = await tx.wait(); // Wait for confirmation on your Hardhat node
  return receipt;
}

/**
 * List an owned ticket asset for resale
 * @param {number} tokenId - Unique asset ID of the ticket
 * @param {string} listingPriceInEth - Asking price in Ether (Must be <= 120% original price)
 */
export async function listTicketForResale(tokenId, listingPriceInEth) {
  const contract = await getContractInstance();
  const priceWei = ethers.parseEther(listingPriceInEth);

  const tx = await contract.listTicketForResale(tokenId, priceWei);
  console.log("Listing transaction submitted:", tx.hash);
  
  return await tx.wait();
}

/**
 * Purchase a secondary market ticket listed for sale
 * @param {number} tokenId - Asset ID of the listed ticket
 * @param {string} priceInEth - Price of the ticket in Ether to transfer
 */
export async function purchaseSecondaryTicket(tokenId, priceInEth) {
  const contract = await getContractInstance();
  const valueWei = ethers.parseEther(priceInEth);

  // Sends transaction value along with call to satisfy require(msg.value >= price)
  const tx = await contract.purchaseSecondaryTicket(tokenId, {
    value: valueWei,
  });
  console.log("Purchase transaction submitted:", tx.hash);
  
  return await tx.wait();
}