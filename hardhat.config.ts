import { defineConfig } from "hardhat/config";
import hardhatToolboxMochaEthers from "@nomicfoundation/hardhat-toolbox-mocha-ethers";

export default defineConfig({
  plugins: [hardhatToolboxMochaEthers],
  solidity: "0.8.28", // Set to 0.8.28 exactly as shown in your lab document
  networks: {
    localhost: {
       url: "http://127.0.0.1:8545",
    },
  },
});