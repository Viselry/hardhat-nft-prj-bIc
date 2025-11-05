// Import các thư viện cần thiết từ Hardhat và Chai
const { loadFixture } = require("@nomicfoundation/hardhat-network-helpers");
const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("MyNFT Contract Test", function () {
  
  // Chúng ta định nghĩa một "fixture" để deploy contract. 
  // Việc này giúp test chạy nhanh hơn bằng cách tái sử dụng trạng thái deploy.
  async function deployMyNFTFixture() {
    // Lấy 3 tài khoản mẫu: owner (Account #0), user1 (Account #1), user2 (Account #2)
    const [owner, user1, user2] = await ethers.getSigners();
    
    // Deploy contract
    const MyNFT = await ethers.getContractFactory("MyNFT");
    const nft = await MyNFT.deploy(); 
    // (Lưu ý: Ethers v6, deploy() đã tự động chờ)

    return { nft, owner, user1, user2 };
  }

  // --- BẮT ĐẦU TEST CASE ---

  // Test Case 1: Kiểm tra Deploy và Mint (Task 1 & 2)
  it("Should deploy, mint, and track ownership correctly", async function () {
    const { nft, owner, user1 } = await loadFixture(deployMyNFTFixture);

    // Kiểm tra tên và symbol
    expect(await nft.name()).to.equal("MyNFT");
    expect(await nft.symbol()).to.equal("MNFT");

    // Mint Token ID 1 cho Owner
    await nft.connect(owner).safeMint(owner.address);
    
    // Kiểm tra xem Owner có sở hữu Token ID 1 không
    expect(await nft.ownerOf(1)).to.equal(owner.address);
    // Kiểm tra số dư của Owner
    expect(await nft.balanceOf(owner.address)).to.equal(1);

    // Mint Token ID 2 cho User 1
    await nft.connect(owner).safeMint(user1.address);
    expect(await nft.ownerOf(2)).to.equal(user1.address);
    expect(await nft.balanceOf(user1.address)).to.equal(1);
  });

  // Test Case 2: Kiểm tra Transfer (Task 4)
  it("Should allow users to transfer NFTs", async function () {
    const { nft, owner, user1, user2 } = await loadFixture(deployMyNFTFixture);
    
    // Mint Token ID 1 cho User 1
    await nft.connect(owner).safeMint(user1.address);
    expect(await nft.ownerOf(1)).to.equal(user1.address);

    // User 1 (chủ sở hữu) chuyển Token ID 1 cho User 2
    // (Chúng ta dùng cú pháp đầy đủ như trong app.js để đảm bảo an toàn)
    await nft.connect(user1)["safeTransferFrom(address,address,uint256)"](
      user1.address, // from
      user2.address, // to
      1              // tokenId
    );

    // Kiểm tra chủ sở hữu mới
    expect(await nft.ownerOf(1)).to.equal(user2.address);
    // Kiểm tra số dư của người gửi (User 1)
    expect(await nft.balanceOf(user1.address)).to.equal(0);
    // Kiểm tra số dư của người nhận (User 2)
    expect(await nft.balanceOf(user2.address)).to.equal(1);
  });

  // Test Case 3: Kiểm tra lỗi (OnlyOwner Mint)
  it("Should REVERT if a non-owner tries to mint", async function () {
    const { nft, user1 } = await loadFixture(deployMyNFTFixture);

    // User 1 (không phải Owner) cố gắng gọi safeMint
    // Chúng ta "mong đợi" (expect) giao dịch này sẽ bị "reverted" (hoàn trả)
    await expect(
      nft.connect(user1).safeMint(user1.address)
    ).to.be.revertedWith("Ownable: caller is not the owner"); 
    // (Lưu ý: OpenZeppelin v4/v5 có thể có thông báo lỗi hơi khác một chút)
  });
});