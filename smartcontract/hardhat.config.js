require("@nomicfoundation/hardhat-toolbox");
require("dotenv").config();

// Multiple ways to detect fork mode for cross-platform compatibility
const shouldFork = 
  process.env.FORK === "true" || 
  process.env.FORK === "1" || 
  process.argv.includes("--fork") ||
  process.argv.includes("Integration.test") ||
  process.argv.includes("uniswap-fork.test");

const hardhatConfig = {
  chainId: shouldFork ? 8453 : 31337,
  hardfork: shouldFork ? "cancun" : "shanghai", // Specify hardfork
  gasPrice: shouldFork ? "auto" : undefined,
  initialBaseFeePerGas: shouldFork ? 0 : undefined,
  blockGasLimit: shouldFork ? 30000000 : undefined,
};

// Only add forking if enabled
if (shouldFork && process.env.BASE_RPC_URL) {
  hardhatConfig.forking = {
    url: process.env.BASE_RPC_URL,
    // Use latest block instead of pinning
  };
  console.log("🔱 Forking Base mainnet at", process.env.BASE_RPC_URL);
} else if (shouldFork) {
  hardhatConfig.forking = {
    url: "https://mainnet.base.org",
    // Use latest block instead of pinning
  };
  console.log("🔱 Forking Base mainnet (using default RPC)");
} else {
  console.log("🧪 Running unit tests without forking");
}

/** @type import('hardhat/config').HardhatUserConfig */
module.exports = {
  solidity: {
    version: "0.8.20",
    settings: {
      optimizer: {
        enabled: true,
        runs: 200,
      },
      evmVersion: "paris",
    },
  },
  networks: {
    hardhat: {
      ...hardhatConfig,
      chains: shouldFork ? {
        8453: {
          hardforkHistory: {
            berlin: 0,
            london: 0,
            arrowGlacier: 0,
            grayGlacier: 0,
            merge: 0,
            shanghai: 0,
            cancun: 0,
          },
        },
      } : undefined,
    },
    baseSepolia: {
      url: process.env.BASE_SEPOLIA_RPC_URL || "https://sepolia.base.org",
      accounts: process.env.PRIVATE_KEY ? [process.env.PRIVATE_KEY] : [],
      chainId: 84532,
    },
    base: {
      url: process.env.BASE_RPC_URL || "https://mainnet.base.org",
      accounts: process.env.PRIVATE_KEY ? [process.env.PRIVATE_KEY] : [],
      chainId: 8453,
    },
  },
  etherscan: {
    apiKey: {
      base: process.env.BASESCAN_API_KEY || "",
      baseSepolia: process.env.BASESCAN_API_KEY || "",
    },
    customChains: [
      {
        network: "base",
        chainId: 8453,
        urls: {
          apiURL: "https://api.basescan.org/api",
          browserURL: "https://basescan.org"
        }
      },
      {
        network: "baseSepolia",
        chainId: 84532,
        urls: {
          apiURL: "https://api-sepolia.basescan.org/api",
          browserURL: "https://sepolia.basescan.org"
        }
      }
    ]
  },
  mocha: {
    timeout: 100000, // 100 seconds for fork tests
  },
};