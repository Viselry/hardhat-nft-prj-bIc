// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20; // Tương thích với OpenZeppelin 4.9.3

import "@openzeppelin/contracts/token/ERC721/extensions/ERC721Enumerable.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/Counters.sol";

contract MyNFT is ERC721Enumerable, Ownable {
    using Counters for Counters.Counter;
    Counters.Counter private _tokenIdCounter;

    event Minted(address indexed to, uint256 indexed tokenId);

    // Constructor cho OpenZeppelin v4 (không cần tham số cho Ownable)
    constructor() ERC721("MyNFT", "MNFT") Ownable() {
        // msg.sender tự động là Owner trong OZ v4
    }

    /// @notice Mint 1 NFT mới cho 'to'. Chỉ Owner (deployer) có thể gọi.
    function safeMint(address to) external onlyOwner returns (uint256) {
        _tokenIdCounter.increment();
        uint256 tokenId = _tokenIdCounter.current();
        _safeMint(to, tokenId);
        emit Minted(to, tokenId);
        return tokenId;
    }

    // (Tùy chọn) Ghi đè _baseURI nếu bạn muốn tokenURI trả về metadata
    function _baseURI() internal pure override returns (string memory) {
        return "https://example.com/metadata/";
    }
}