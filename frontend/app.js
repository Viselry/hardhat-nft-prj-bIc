// frontend/app.js (Phiên bản Nâng cấp - Ethers v6)
(async () => {
  // Lấy các phần tử DOM
  const connectBtn = document.getElementById("connectBtn");
  const accountInfo = document.getElementById("accountInfo");
  const networkInfo = document.getElementById("networkInfo");
  const statusEl = document.getElementById("status");
  const mintBtn = document.getElementById("mintBtn");
  const refreshBtn = document.getElementById("refreshBtn");
  const myNftsList = document.getElementById("myNfts");
  const transferBtn = document.getElementById("transferBtn");
  const txTokenId = document.getElementById("txTokenId");
  const txRecipient = document.getElementById("txRecipient");

  let provider, signer, userAddress, tokenContract;
  let contractAddress, tokenABI;

  // 1. Load ABI và Địa chỉ (từ file deploy.js đã tạo)
  async function loadContractData() {
    try {
      const addrRes = await fetch("./contract-address.json");
      const addrData = await addrRes.json();
      contractAddress = addrData.address;

      const abiRes = await fetch("./MyNFT-ABI.json");
      tokenABI = await abiRes.json();

      if (!contractAddress || !tokenABI) {
        throw new Error("Không thể load file config contract. Đã deploy chưa?");
      }
    } catch (e) {
      statusEl.innerText = e.message;
      console.error(e);
      return false;
    }
    return true;
  }

  // 2. Kết nối MetaMask
  connectBtn.onclick = async () => {
    try {
      if (!window.ethereum) throw new Error("Vui lòng cài đặt MetaMask!");
      
      provider = new ethers.BrowserProvider(window.ethereum);
      signer = await provider.getSigner();
      userAddress = await signer.getAddress();
      
      tokenContract = new ethers.Contract(contractAddress, tokenABI, signer);

      const net = await provider.getNetwork();
      networkInfo.innerText = `${net.name || "local"} (${net.chainId})`;
      accountInfo.innerText = `${userAddress.substring(0, 6)}...${userAddress.substring(38)}`;
      connectBtn.innerText = "Đã kết nối";
      statusEl.innerText = "Đã kết nối. Sẵn sàng.";

      // Tự động load NFT
      await refreshMyNfts();
      
      // *** NÂNG CẤP: Thiết lập bộ lắng nghe sự kiện ***
      setupEventListeners();

    } catch (e) {
      console.error(e);
      statusEl.innerText = `Lỗi kết nối: ${e.message}`;
    }
  };

  // 3. Lấy danh sách NFT
  async function refreshMyNfts() {
    if (!tokenContract || !userAddress) {
      statusEl.innerText = "Vui lòng kết nối ví trước.";
      return;
    }
    try {
      statusEl.innerText = "Đang tải NFT của bạn...";
      myNftsList.innerHTML = ""; 
      
      const count = await tokenContract.balanceOf(userAddress);
      const n = Number(count);

      if (n === 0) {
        statusEl.innerText = "Bạn không sở hữu NFT nào.";
        return;
      }

      for (let i = 0; i < n; i++) {
        const id = await tokenContract.tokenOfOwnerByIndex(userAddress, i);
        const li = document.createElement("li");
        li.innerText = `Token ID: ${id.toString()}`;
        myNftsList.appendChild(li);
      }
      statusEl.innerText = `Tìm thấy ${n} NFT.`;

    } catch (e) {
      console.error(e);
      statusEl.innerText = `Lỗi khi tải NFT: ${e.message}`;
    }
  }
  refreshBtn.onclick = refreshMyNfts;

  // 4. Mint NFT
  mintBtn.onclick = async () => {
    if (!tokenContract) { statusEl.innerText = "Vui lòng kết nối ví trước."; return; }
    try {
      statusEl.innerText = "Đang gửi giao dịch Mint... Vui lòng xác nhận trên MetaMask.";
      
      const tx = await tokenContract.safeMint(userAddress);
      const receipt = await tx.wait(); 
      
      statusEl.innerText = `Mint thành công! Tx: ${receipt.hash}`;
      // (Không cần gọi refreshMyNfts() nữa vì Event Listener sẽ tự động làm)
    } catch (e) {
      console.error(e);
      statusEl.innerText = `Lỗi Mint: ${e.reason || e.message}`;
    }
  };

  // 5. Chuyển NFT
  transferBtn.onclick = async () => {
    if (!tokenContract || !userAddress) { statusEl.innerText = "Vui lòng kết nối ví trước."; return; }
    
    const tokenId = txTokenId.value;
    const to = txRecipient.value;

    if (!tokenId || !ethers.isAddress(to)) {
      statusEl.innerText = "Vui lòng nhập Token ID và địa chỉ Recipient hợp lệ.";
      return;
    }

    try {
      // *** NÂNG CẤP: Kiểm tra xem bạn có sở hữu NFT này không ***
      const ownerOf = await tokenContract.ownerOf(tokenId);
      if (ownerOf.toLowerCase() !== userAddress.toLowerCase()) {
        statusEl.innerText = "Lỗi: Bạn không sở hữu Token ID này.";
        return;
      }

      statusEl.innerText = "Đang gửi giao dịch Transfer... Vui lòng xác nhận trên MetaMask.";
      
      const tx = await tokenContract["safeTransferFrom(address,address,uint256)"](userAddress, to, tokenId);
      await tx.wait();
      
      statusEl.innerText = `Chuyển thành công!`;
      // (Không cần gọi refreshMyNfts() nữa vì Event Listener sẽ tự động làm)
    } catch (e) {
      console.error(e);
      statusEl.innerText = `Lỗi Transfer: ${e.reason || e.message}`;
    }
  };

  // 6. *** HÀM MỚI: Thiết lập Event Listeners ***
  function setupEventListeners() {
    // Xóa các listener cũ (nếu có) để tránh gọi nhiều lần
    tokenContract.removeAllListeners("Minted");
    tokenContract.removeAllListeners("Transfer");

    // Lắng nghe sự kiện Minted
    tokenContract.on("Minted", (to, tokenId, event) => {
      console.log("Sự kiện Minted:", to, tokenId.toString());
      // Nếu NFT được mint cho chúng ta, hãy cập nhật danh sách
      if (to.toLowerCase() === userAddress.toLowerCase()) {
        statusEl.innerText = "Phát hiện Mint mới! Cập nhật...";
        refreshMyNfts();
      }
    });

    // Lắng nghe sự kiện Transfer
    tokenContract.on("Transfer", (from, to, tokenId, event) => {
      console.log("Sự kiện Transfer:", from, to, tokenId.toString());
      // Nếu chúng ta là người gửi HOẶC người nhận, hãy cập nhật
      if (from.toLowerCase() === userAddress.toLowerCase() || to.toLowerCase() === userAddress.toLowerCase()) {
        statusEl.innerText = "Phát hiện Transfer! Cập nhật...";
        refreshMyNfts();
      }
    });
  }

  // Chạy hàm load config khi trang tải
  loadContractData();

})();