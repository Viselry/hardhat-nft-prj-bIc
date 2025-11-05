const hre = require("hardhat");
const fs = require("fs");
const path = require("path");

async function main() {
  const [deployer] = await hre.ethers.getSigners();
  console.log("Deploying contracts with the account:", deployer.address);

  const MyNFT = await hre.ethers.getContractFactory("MyNFT");
  const myNft = await MyNFT.deploy(); // Ethers v6 auto-waits

  // Cú pháp Ethers v6 để lấy địa chỉ
  const address = await myNft.getAddress(); 
  console.log("MyNFT deployed to:", address);

  // --- Tự động sao chép ABI và Địa chỉ sang /frontend ---
  const frontendDir = path.join(__dirname, "..", "frontend");
  if (!fs.existsSync(frontendDir)) {
    fs.mkdirSync(frontendDir);
  }

  // Ghi ABI (Lưu ý: tên artifact là "MyNFT" trong "contracts/MyNFT.sol")
  const artifact = await hre.artifacts.readArtifact("MyNFT");
  fs.writeFileSync(
    path.join(frontendDir, "MyNFT-ABI.json"), // Đặt tên file ABI rõ ràng
    JSON.stringify(artifact.abi, null, 2)
  );

  // Ghi địa chỉ contract
  fs.writeFileSync(
    path.join(frontendDir, "contract-address.json"),
    JSON.stringify({ address: address }, null, 2)
  );

  console.log("Đã sao chép ABI và Địa chỉ Contract vào thư mục /frontend");
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});