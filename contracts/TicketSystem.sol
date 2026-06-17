// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

contract AntiScalpingTicketing {
    
    address public owner;
    uint256 private _tokenIds;

    struct Ticket {
        uint256 eventId;
        uint256 originalPrice;
        uint256 maxResalePrice;
        bool isForSale;
        uint256 currentListingPrice;
        address currentOwner;
    }

    mapping(uint256 => Ticket) public tickets;

    event TicketMinted(uint256 indexed tokenId, address indexed purchaser, uint256 eventId, uint256 originalPrice);
    event TicketListed(uint256 indexed tokenId, uint256 listingPrice);
    event TicketResold(uint256 indexed tokenId, address indexed oldOwner, address indexed newOwner, uint256 price);

    modifier onlyOwner() {
        require(msg.sender == owner, "Not authorized admin");
        _;
    }

    constructor() {
        owner = msg.sender;
    }

    function mintTicket(address to, uint256 eventId, uint256 price) public onlyOwner returns (uint256) {
        _tokenIds++;
        uint256 newTokenId = _tokenIds;
        
        tickets[newTokenId] = Ticket({
            eventId: eventId,
            originalPrice: price,
            maxResalePrice: (price * 120) / 100, // Strict 120% Resale Cap Rule
            isForSale: false,
            currentListingPrice: 0,
            currentOwner: to
        });

        emit TicketMinted(newTokenId, to, eventId, price);
        return newTokenId;
    }

    function listTicketForResale(uint256 tokenId, uint256 listingPrice) public {
        require(tickets[tokenId].currentOwner == msg.sender, "Caller does not own this ticket asset");
        require(listingPrice <= tickets[tokenId].maxResalePrice, "Listing price exceeds anti-scalping cap");
        
        tickets[tokenId].isForSale = true;
        tickets[tokenId].currentListingPrice = listingPrice;

        emit TicketListed(tokenId, listingPrice);
    }

    function purchaseSecondaryTicket(uint256 tokenId) public payable {
        Ticket memory ticket = tickets[tokenId];
        address seller = ticket.currentOwner;

        require(ticket.isForSale, "This ticket asset is not listed for public resale");
        require(msg.value >= ticket.currentListingPrice, "Insufficient Ether balance sent");
        require(seller != msg.sender, "Cannot purchase your own listed ticket asset");

        // State changes before external interactions (Checks-Effects-Interactions)
        tickets[tokenId].isForSale = false;
        tickets[tokenId].currentListingPrice = 0;
        tickets[tokenId].currentOwner = msg.sender;

        (bool success, ) = payable(seller).call{value: msg.value}("");
        require(success, "Ether transfer to ticket seller failed");

        emit TicketResold(tokenId, seller, msg.sender, msg.value);
    }
}