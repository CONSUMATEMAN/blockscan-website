
import { BrowserProvider, JsonRpcSigner } from "ethers";

export const BSC_CHAIN_ID = 56;

export async function connectBlockLaunchWallet(): Promise<{
  provider: BrowserProvider;
  signer: JsonRpcSigner;
  address: string;
}> {
  if (typeof window === "undefined") {
    throw new Error("Wallet connection is only available in the browser.");
  }

  const ethereum = (
    window as Window & {
      ethereum?: import("ethers").Eip1193Provider;
    }
  ).ethereum;

  if (!ethereum) {
    throw new Error("MetaMask is not installed. Please install MetaMask.");
  }

  let provider = new BrowserProvider(ethereum);

  await provider.send("eth_requestAccounts", []);

  let network = await provider.getNetwork();

  if (Number(network.chainId) !== BSC_CHAIN_ID) {
    try {
      await provider.send("wallet_switchEthereumChain", [
        { chainId: "0x38" },
      ]);
    } catch (error: unknown) {
      const walletError = error as { code?: number };

      if (walletError.code === 4902) {
        await provider.send("wallet_addEthereumChain", [
          {
            chainId: "0x38",
            chainName: "BNB Smart Chain",
            nativeCurrency: {
              name: "BNB",
              symbol: "BNB",
              decimals: 18,
            },
            rpcUrls: ["https://bsc-dataseed.binance.org/"],
            blockExplorerUrls: ["https://bscscan.com/"],
          },
        ]);
      } else {
        throw error;
      }
    }

    provider = new BrowserProvider(ethereum);
    network = await provider.getNetwork();
  }

  if (Number(network.chainId) !== BSC_CHAIN_ID) {
    throw new Error("Please switch to BNB Smart Chain Mainnet.");
  }

  const signer = await provider.getSigner();
  const address = await signer.getAddress();

  return { provider, signer, address };
}
