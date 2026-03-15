# ☕ Coffee Market DApp - Blockchain Ecosystem

Dự án là một ứng dụng phi tập trung (DApp) mô phỏng hệ sinh thái quản lý và kinh doanh quán Cafe. Toàn bộ logic về vật phẩm, quyền sở hữu và chế tạo đều được xử lý minh bạch trên Smart Contract theo tiêu chuẩn **ERC-1155**.

---

## 🌟 Tính năng nổi bật

* **🎒 Kho hàng thông minh:** Hiển thị số dư các vật phẩm như Hạt Cafe (ID 1), Máy xay (ID 2), Ly Espresso (ID 3) trực tiếp từ ví MetaMask.
* **🍳 Hệ thống Chế tạo (Crafting):** Cho phép kết hợp nguyên liệu theo công thức. Khi chế tạo, Smart Contract sẽ tự động tiêu hủy (Burn) nguyên liệu thô và đúc mới (Mint) sản phẩm hoàn chỉnh.
* **🛠️ Trung tâm điều hành (Admin):** Giao diện riêng cho chủ sở hữu để phát hành vật phẩm hệ thống cho người dùng (Minting).
* **🎵 Không gian Lofi:** Tích hợp trình phát nhạc YouTube ẩn, mang lại cảm giác chill như đang ngồi tại quán cafe thật.
* **📊 Lịch sử giao dịch:** Lưu trữ và truy xuất các hoạt động mua bán, chế tạo thông qua Backend Express và MongoDB.
* **🔔 Thông báo Toast:** Hệ thống thông báo trạng thái giao dịch (Thành công/Thất bại) mượt mà bằng hiệu ứng animation.

---

## 🛠️ Công nghệ sử dụng

| Thành phần | Công nghệ |
| :--- | :--- |
| **Smart Contract** | Solidity ^0.8.20, OpenZeppelin (ERC-1155, Ownable) |
| **Blockchain Tool** | Truffle, Ganache |
| **Frontend** | React.js (Hooks), Ethers.js, Axios |
| **Backend** | Node.js, Express |
| **Database** | MongoDB (Mongoose) |

---

## 🍳 Công thức Chế tạo (Standard Recipe)

Hệ thống tuân thủ nghiêm ngặt logic của Smart Contract:

| Nguyên liệu (Burn) | Công cụ (Yêu cầu) | Sản phẩm (Mint) |
| :--- | :--- | :--- |
| **1 Hạt Cafe (ID 1)** | **1 Máy xay (ID 2)** | **1 Ly Espresso (ID 3)** |

*Lưu ý: Hạt cafe sẽ bị mất đi sau khi chế tạo, nhưng Máy xay là vật phẩm vĩnh viễn không bị tiêu biến.*

---

## 🚀 Hướng dẫn cài đặt và khởi chạy (Full Setup)

### 1. Chuẩn bị Blockchain Local (Ganache)
* Tải và cài đặt **Ganache UI** từ [trufflesuite.com](https://trufflesuite.com/ganache/).
* Khởi tạo một Workspace mới (Quickstart).
* Mặc định Ganache chạy tại: `HTTP://127.0.0.1:7545` (Network ID: `5777`).

### 2. Triển khai Smart Contract (Truffle)
Tại thư mục gốc của dự án, cài đặt các thư viện cần thiết và tiến hành Deploy:

```bash
# Cài đặt thư viện tiêu chuẩn của OpenZeppelin
npm install @openzeppelin/contracts

# Biên dịch và triển khai lên mạng Ganache
truffle migrate --reset

```

**Sau khi Deploy thành công:**



* Copy **Contract Address** từ Terminal dán vào biến `CONTRACT_ADDRESS` trong file `index.html`.

* Mở file `build/contracts/CafeBlockchain.json`, copy mảng trong `"abi": [...]` dán vào biến `CONTRACT_ABI` trong file `index.html`.



### 3. Cài đặt Backend & Database (MongoDB)

Đảm bảo đã cài đặt **MongoDB Community Server** và đang chạy tại port `27017`.



```bash

cd backend

npm install

node app.js
```

Backend sẽ hoạt động tại địa chỉ: http://localhost:5000.



### 4. Khởi chạy Frontend & MetaMask
* **Mở trình duyệt:** Sử dụng trình duyệt đã cài đặt ví **MetaMask**.
* **Cấu hình mạng:** Thêm mạng mới (Add Network) với thông số:
    * **RPC URL:** `http://127.0.0.1:7545`
    * **Chain ID:** `1337` hoặc `5777`
* **Import tài khoản:** Lấy **Private Key** của một tài khoản bất kỳ từ Ganache và nhập vào MetaMask để có sẵn 100 ETH thử nghiệm.
* **Chạy ứng dụng:**
     Đảm bảo đã cài đặt `serve` (nếu chưa, chạy: `npm install -g serve`).
     Tại thư mục gốc của dự án, thực hiện lệnh:
    ```bash
    serve src
    ```
     Truy cập địa chỉ hiển thị trên Terminal (thường là `http://localhost:3000`) để sử dụng DApp.

---



## 📁 Cấu trúc thư mục



* **`/contracts`**: Chứa mã nguồn Smart Contract Solidity (ERC-1155).

* **`/backend`**: Server Node.js xử lý API lưu trữ lịch sử và tương tác MongoDB.

* **`/hooks`**: Custom Hook `useWeb3.js` xử lý logic kết nối và tương tác Blockchain.

* **`/components`**: Các thành phần giao diện (`AdminView`, `CraftView`, `InventoryView`, v.v.).

* **`/assets`**: Chứa hình ảnh vật phẩm (`.webp`) và tài nguyên giao diện.



---
