// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

/**
 * @title ProductRegistry
 * @notice Stores product transaction records on-chain.
 *         Deploy on Sepolia for testing.
 */
contract ProductRegistry {
    struct ProductEntry {
        address sender;
        string productId;
        string productName;
        uint256 quantity;
        uint256 priceWei;       // total price in wei
        uint256 timestamp;
    }

    ProductEntry[] private _entries;

    event ProductAdded(
        address indexed sender,
        string productId,
        string productName,
        uint256 quantity,
        uint256 priceWei,
        uint256 timestamp
    );

    /**
     * @notice Add a product transaction. msg.value must equal priceWei.
     */
    function addProduct(
        string calldata productId,
        string calldata productName,
        uint256 quantity,
        uint256 priceWei
    ) external payable {
        require(bytes(productId).length > 0, "ProductRegistry: empty productId");
        require(bytes(productName).length > 0, "ProductRegistry: empty productName");
        require(quantity > 0, "ProductRegistry: quantity must be > 0");
        require(priceWei > 0, "ProductRegistry: price must be > 0");
        require(msg.value == priceWei, "ProductRegistry: incorrect ETH sent");

        _entries.push(ProductEntry({
            sender: msg.sender,
            productId: productId,
            productName: productName,
            quantity: quantity,
            priceWei: priceWei,
            timestamp: block.timestamp
        }));

        emit ProductAdded(msg.sender, productId, productName, quantity, priceWei, block.timestamp);
    }

    /**
     * @notice Return all product entries.
     */
    function getProducts() external view returns (ProductEntry[] memory) {
        return _entries;
    }

    /**
     * @notice Return total number of product entries.
     */
    function getCount() external view returns (uint256) {
        return _entries.length;
    }

    /**
     * @notice Withdraw collected ETH to owner (add Ownable if needed).
     *         For demo purposes, anyone can call — restrict in production!
     */
    function withdraw() external {
        payable(msg.sender).transfer(address(this).balance);
    }
}
