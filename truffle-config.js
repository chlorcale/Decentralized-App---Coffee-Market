module.exports = {
  networks: {
    development: {
      host: "127.0.0.1",     // Địa chỉ localhost
      port: 7545,            // Cổng của Ganache UI
      network_id: "*",       // Khớp với bất kỳ network ID nào
    },
  },

  compilers: {
  solc: {
    version: "0.8.20", // Đảm bảo dùng bản 0.8.24 trở lên
    settings: {
      optimizer: {
        enabled: true,
        runs: 200
      },
      // THÊM DÒNG DƯỚI ĐÂY LÀ QUAN TRỌNG NHẤT
      evmVersion: "london"
    }
  }
}
};