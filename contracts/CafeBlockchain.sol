// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC1155/ERC1155.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/security/ReentrancyGuard.sol";

contract CafeBlockchain is ERC1155, Ownable, ReentrancyGuard {
    uint256 public constant COFFEE_BEAN = 1;
    uint256 public constant GRINDER = 2;
    uint256 public constant ESPRESSO = 3;

    struct Auction {
        address seller;
        uint256 itemId;
        uint256 amount;
        uint256 minPrice;
        uint256 highestBid;
        address highestBidder;
        uint256 endTime;
        bool active;
    }

    struct ItemInfo {
        string name;
        string description;
        string imageUrl;
    }

    mapping(uint256 => Auction) public auctions;
    mapping(uint256 => ItemInfo) public itemDetails;
    mapping(address => uint256) public reputation;
    mapping(address => mapping(uint256 => uint256)) public pendingReturns;

    event ItemPurchased(address indexed buyer, uint256 itemId, uint256 price);
    event AuctionStarted(uint256 indexed itemId, uint256 minPrice, uint256 endTime);

    constructor() ERC1155("") Ownable() {
        itemDetails[COFFEE_BEAN] = ItemInfo("Hat Cafe Arabica", "Chat luong cao", "assets/coffee-bean.webp");
        itemDetails[GRINDER] = ItemInfo("May xay Cafe Pro", "Xay min hat", "assets/grinder.webp");
        itemDetails[ESPRESSO] = ItemInfo("Ly Espresso", "Dam dac", "assets/espresso.webp");
    }

    function adminMint(address to, uint256 id, uint256 amount) external onlyOwner {
        _mint(to, id, amount, "");
    }

    function startAuction(uint256 id, uint256 amount, uint256 minPrice, uint256 durationHours) external {
        require(balanceOf(msg.sender, id) >= amount, "Khong du vat pham");
        require(!auctions[id].active, "Dang co dau gia");

        safeTransferFrom(msg.sender, address(this), id, amount, "");

        auctions[id] = Auction({
            seller: msg.sender,
            itemId: id,
            amount: amount,
            minPrice: minPrice,
            highestBid: 0,
            highestBidder: address(0),
            endTime: block.timestamp + (durationHours * 1 hours),
            active: true
        });

        emit AuctionStarted(id, minPrice, auctions[id].endTime);
    }

    function bid(uint256 id) external payable nonReentrant {
        Auction storage auction = auctions[id];
        require(auction.active, "Dau gia khong ton tai");
        require(block.timestamp < auction.endTime, "Da het thoi gian");
        require(msg.value > auction.highestBid && msg.value >= auction.minPrice, "Gia thap");

        if (auction.highestBidder != address(0)) {
            pendingReturns[auction.highestBidder][id] += auction.highestBid;
        }

        auction.highestBidder = msg.sender;
        auction.highestBid = msg.value;
    }

    function endAuction(uint256 id) external nonReentrant {
        Auction storage auction = auctions[id];
        require(auction.active, "Khong active");
        require(block.timestamp >= auction.endTime, "Chua het gio");

        auction.active = false;
        if (auction.highestBidder != address(0)) {
            _safeTransferFrom(address(this), auction.highestBidder, auction.itemId, auction.amount, "");
            payable(auction.seller).transfer(auction.highestBid);
            reputation[auction.highestBidder] += 10;
            emit ItemPurchased(auction.highestBidder, auction.itemId, auction.highestBid);
        } else {
            _safeTransferFrom(address(this), auction.seller, auction.itemId, auction.amount, "");
        }
    }

    function withdrawBidMoney(uint256 id) external nonReentrant {
        uint256 amount = pendingReturns[msg.sender][id];
        require(amount > 0, "Khong co tien");
        pendingReturns[msg.sender][id] = 0;
        payable(msg.sender).transfer(amount);
    }

    function onERC1155Received(address, address, uint256, uint256, bytes memory) public virtual returns (bytes4) {
        return this.onERC1155Received.selector;
    }

    function onERC1155BatchReceived(address, address, uint256[] memory, uint256[] memory, bytes memory) public virtual returns (bytes4) {
        return this.onERC1155BatchReceived.selector;
    }
    // Công thức chuẩn: 1 Hạt Cafe (Mất đi) + Có Máy xay (Không mất) = 1 Espresso
    function craftEspresso() external {
        // 1. Kiểm tra: Phải có ít nhất 1 hạt Cafe (ID 1)
        require(balanceOf(msg.sender, COFFEE_BEAN) >= 1, "Ban khong du Hat Cafe (ID 1)!");
        
        // 2. Kiểm tra: Phải có Máy xay (ID 2) trong kho
        // Lưu ý: Chúng ta không dùng _burn cho máy xay vì máy xay dùng xong vẫn còn đó
        require(balanceOf(msg.sender, GRINDER) >= 1, "Ban can phai co May xay (ID 2) moi pha duoc!");

        // 3. Thực hiện: Trừ (Burn) 1 hạt Cafe
        _burn(msg.sender, COFFEE_BEAN, 1);

        // 4. Kết quả: Tạo ra (Mint) 1 ly Espresso (ID 3)
        _mint(msg.sender, ESPRESSO, 1, "");

        // Tặng thêm điểm uy tín vì sếp chăm chỉ pha chế
        reputation[msg.sender] += 5;
    }

    // Hàm Thưởng thức Espresso (Để làm nhiệm vụ Tiêu thụ)
    function consumeEspresso() external {
        require(balanceOf(msg.sender, ESPRESSO) >= 1, "Ban khong co Ly Espresso nao!");
        
        // Đốt ly Espresso đi (Uống hết)
        _burn(msg.sender, ESPRESSO, 1);
        
        // Tăng thêm uy tín
        reputation[msg.sender] += 2;
    }
}