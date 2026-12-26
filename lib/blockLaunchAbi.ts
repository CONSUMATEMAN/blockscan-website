
export const BLOCK_LAUNCH_FACTORY_ABI = [
  "function launchToken((string tokenName,string tokenSymbol,uint256 initialSupply,uint256 marketingTax,uint256 liquidityTax,uint256 burnTax,uint256 developerTax,uint256 blockRewardTax,uint256 maxWalletPercent,address marketingWallet,address developerWallet) params) returns (address)",

  "event TokenLaunched(address indexed owner,address indexed token,string name,string symbol,uint256 supply)",
];
