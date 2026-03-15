const CafeBlockchain = artifacts.require("CafeBlockchain");

module.exports = function (deployer) {
  deployer.deploy(CafeBlockchain);
};