const hre = require("hardhat");
const fs = require("fs");
const path = require("path");

async function main() {
  const [deployer] = await hre.ethers.getSigners();
  console.log("Minting NFT for:", deployer.address);

  // Lấy địa chỉ contract từ file
  const frontendDir = path.join(__dirname, "..", "frontend");
  const addrFile = require(path.join(frontendDir, "contract-address.json"));
  const addr = addrFile.address;
  if (!addr) {
    throw new Error("contract-address.json không tìm thấy hoặc thiếu địa chỉ.");
  }

  // Lấy ABI
  const abiFile = require(path.join(frontendDir, "MyNFT-ABI.json"));

  // Kết nối với contract (Ethers v6)
  const nftContract = new hre.ethers.Contract(addr, abiFile, deployer);

  // Mint 2 NFT cho deployer (Account #0)
  console.log("Đang mint Token ID 1...");
  const tx1 = await nftContract.safeMint(deployer.address);
  await tx1.wait();
  console.log("Đã mint thành công Token ID: 1");

  console.log("Đang mint Token ID 2...");
  const tx2 = await nftContract.safeMint(deployer.address);
  await tx2.wait();
  console.log("Đã mint thành công Token ID: 2");

  console.log("Hoàn thành mint 2 NFTs cho Account #0.");
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});