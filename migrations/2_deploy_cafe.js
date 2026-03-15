const CafeBlockchain = artifacts.require("CafeBlockchain");

module.exports = async function (deployer, network, accounts) {
  await deployer.deploy(CafeBlockchain);
  const instance = await CafeBlockchain.deployed();

  // Tự động Mint cho ví đầu tiên (ví của ông) 10 hạt cafe để test
  const adminAddress = accounts[0];
  await instance.adminMint(adminAddress, 1, 10); 
  console.log("🎁 Đã tự động tặng 10 Hạt Cafe cho Admin sau khi Reset!");
};