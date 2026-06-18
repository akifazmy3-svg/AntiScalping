export const CONTRACT_ADDRESS = "0x5FbDB2315678afecb367f032d93F642f64180aa3";

export const CONTRACT_ABI = [
  "function mintTicket(address to, uint256 eventId, uint256 price) public returns (uint256)",
  "function listTicketForResale(uint256 tokenId, uint256 listingPrice) public",
  "function purchaseSecondaryTicket(uint256 tokenId) public payable",
  "function tickets(uint256) public view returns (uint256 eventId, uint256 originalPrice, uint256 maxResalePrice, bool isForSale, uint256 currentListingPrice, address currentOwner)",
  "function owner() public view returns (address)"
];