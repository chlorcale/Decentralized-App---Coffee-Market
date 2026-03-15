// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC1155/ERC1155.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/security/ReentrancyGuard.sol";

contract CafeBlockchain is ERC1155, Ownable, ReentrancyGuard {
    
    // --- CẤU TRÚC DỮ LIỆU ---
    struct ItemTemplate {
        string name;
        string description;
        string imageUrl;
        uint256 itemType;         // 0: Nguyên liệu, 1: Công cụ, 2: Thành phẩm
        uint256 minRepRequired;   // Điểm uy tín tối thiểu để mở khóa/mua
        bool exists;
    }

    struct Recipe {
        uint256[] inputIds;
        uint256[] amounts;
        uint256 toolId;           // 0 nếu không cần công cụ
        bool active;
    }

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

    struct MarketItem {
        address seller;
        uint256 itemId;
        uint256 price;
        bool isOpen;
    }

    // --- TRẠNG THÁI HỆ THỐNG ---
    uint256 public itemCounter;
    mapping(uint256 => ItemTemplate) public itemTemplates;
    mapping(uint256 => Recipe) public recipes;
    mapping(uint256 => Auction) public auctions;
    mapping(uint256 => MarketItem) public marketItems;
    mapping(address => uint256) public reputation;
    mapping(address => mapping(uint256 => uint256)) public pendingReturns;

    // --- SỰ KIỆN ---
    event ItemTemplateCreated(uint256 indexed id, string name, uint256 minRep);
    event RecipeSet(uint256 indexed outputId);
    event ItemListed(address indexed seller, uint256 itemId, uint256 price);
    event ItemUnlisted(address indexed seller, uint256 itemId);
    event ItemPurchased(address indexed buyer, uint256 itemId, uint256 price);
    event AuctionStarted(uint256 indexed itemId, uint256 minPrice, uint256 endTime);
    event Crafted(address indexed creator, uint256 outputId);

    constructor() ERC1155("") Ownable() {
        // Khởi tạo 3 vật phẩm cơ bản (Yêu cầu 0 điểm uy tín)
        _createInitialTemplate("Hat Cafe Arabica", "Nguyen lieu co ban", "assets/coffee-bean.webp", 0, 0);
        _createInitialTemplate("May xay Cafe Pro", "Cong cu xay hat", "assets/grinder.webp", 1, 0);
        _createInitialTemplate("Ly Espresso", "Thanh pham dam dac", "assets/espresso.webp", 2, 0);
    }

    function _createInitialTemplate(string memory n, string memory d, string memory img, uint256 t, uint256 rep) internal {
        itemCounter++;
        itemTemplates[itemCounter] = ItemTemplate(n, d, img, t, rep, true);
    }

    // ==========================================
    // 🏗️ ADMIN: QUẢN LÝ VẬT PHẨM ĐỘNG (LEVEL LOCK)
    // ==========================================

    function createItemTemplate(
        string memory _name, 
        string memory _description, 
        string memory _imageUrl,
        uint256 _itemType,
        uint256 _minRepRequired
    ) external onlyOwner {
        itemCounter++;
        itemTemplates[itemCounter] = ItemTemplate(_name, _description, _imageUrl, _itemType, _minRepRequired, true);
        emit ItemTemplateCreated(itemCounter, _name, _minRepRequired);
    }

    function setRecipe(
        uint256 _outputId,
        uint256[] memory _inputs,
        uint256[] memory _amounts,
        uint256 _toolId
    ) external onlyOwner {
        require(itemTemplates[_outputId].exists, "Vat pham chua ton tai");
        recipes[_outputId] = Recipe(_inputs, _amounts, _toolId, true);
        emit RecipeSet(_outputId);
    }

    function adminMint(address to, uint256 id, uint256 amount) external onlyOwner {
        require(itemTemplates[id].exists, "ID khong ton tai");
        _mint(to, id, amount, "");
    }

    // ==========================================
    // 🛒 MARKETPLACE (KIỂM TRA UY TÍN TẠI CONTRACT)
    // ==========================================

    function listItem(uint256 _itemId, uint256 _price) external {
        require(balanceOf(msg.sender, _itemId) >= 1, "Ban khong co vat pham");
        // Người bán phải đủ trình độ sở hữu vật phẩm này (Bảo mật thêm)
        require(reputation[msg.sender] >= itemTemplates[_itemId].minRepRequired, "Chua du level de ban");

        safeTransferFrom(msg.sender, address(this), _itemId, 1, "");

        marketItems[_itemId] = MarketItem({
            seller: msg.sender,
            itemId: _itemId,
            price: _price,
            isOpen: true
        });

        emit ItemListed(msg.sender, _itemId, _price);
    }

    function buyItem(uint256 _itemId) external payable nonReentrant {
        MarketItem storage item = marketItems[_itemId];
        require(item.isOpen, "Vat pham khong con tren cho");
        
        // KIỂM TRA LEVEL: Người mua phải đạt mốc uy tín của vật phẩm
        require(reputation[msg.sender] >= itemTemplates[item.itemId].minRepRequired, "Cap do cua ban chua du de mua vat pham nay!");
        
        require(msg.value >= item.price, "Khong du tien");

        item.isOpen = false;
        payable(item.seller).transfer(msg.value);
        _safeTransferFrom(address(this), msg.sender, item.itemId, 1, "");

        // Tăng uy tín khi mua hàng thành công
        reputation[msg.sender] += 5;

        emit ItemPurchased(msg.sender, item.itemId, msg.value);
    }

    // ==========================================
    // 🍳 CHẾ TẠO (CRAFTING)
    // ==========================================

    function craft(uint256 _targetId) external nonReentrant {
        Recipe storage recipe = recipes[_targetId];
        require(recipe.active, "Cong thuc khong ton tai");
        
        // Kiểm tra level để chế tạo
        require(reputation[msg.sender] >= itemTemplates[_targetId].minRepRequired, "Chua du level de che tao mon nay");

        if (recipe.toolId != 0) {
            require(balanceOf(msg.sender, recipe.toolId) >= 1, "Thieu cong cu");
        }

        for (uint256 i = 0; i < recipe.inputIds.length; i++) {
            require(balanceOf(msg.sender, recipe.inputIds[i]) >= recipe.amounts[i], "Thieu nguyen lieu");
            _burn(msg.sender, recipe.inputIds[i], recipe.amounts[i]);
        }

        _mint(msg.sender, _targetId, 1, "");
        reputation[msg.sender] += 10; // Chế tạo được nhiều điểm hơn mua
        emit Crafted(msg.sender, _targetId);
    }

    // ==========================================
    // 🔨 ĐẤU GIÁ (AUCTION)
    // ==========================================

    function startAuction(uint256 id, uint256 amount, uint256 minPrice, uint256 durationHours) external {
        require(balanceOf(msg.sender, id) >= amount, "Khong du vat pham");
        require(reputation[msg.sender] >= itemTemplates[id].minRepRequired, "Level thap");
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
        require(auction.active, "Khong ton tai");
        require(reputation[msg.sender] >= itemTemplates[auction.itemId].minRepRequired, "Ban chua du level de tham gia dau gia mon nay");
        require(block.timestamp < auction.endTime, "Het gio");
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
            reputation[auction.highestBidder] += 20;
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

    // --- TIÊU THỤ ---
    function consumeItem(uint256 _id) external {
        require(balanceOf(msg.sender, _id) >= 1, "Ban khong co vat pham");
        _burn(msg.sender, _id, 1);
        reputation[msg.sender] += 2;
    }

    // Boilerplate ERC1155
    function onERC1155Received(address, address, uint256, uint256, bytes memory) public virtual returns (bytes4) {
        return this.onERC1155Received.selector;
    }
    function onERC1155BatchReceived(address, address, uint256[] memory, uint256[] memory, bytes memory) public virtual returns (bytes4) {
        return this.onERC1155BatchReceived.selector;
    }
}