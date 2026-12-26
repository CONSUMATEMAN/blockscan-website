
"use client";

import { useState, type FormEvent } from "react";
import {
  Contract,
  formatEther,
  isAddress,
  ZeroAddress,
} from "ethers";
import {
  Rocket,
  Upload,
  Coins,
  ShieldCheck,
  Settings2,
  ArrowRight,
  Image as ImageIcon,
  Lock,
  Wallet,
  ExternalLink,
  Loader2,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";

import { BLOCK_LAUNCH_FACTORY_ADDRESS } from "@/lib/blockLaunchConfig";
import { BLOCK_LAUNCH_FACTORY_ABI } from "@/lib/blockLaunchAbi";
import { connectBlockLaunchWallet } from "@/lib/blockLaunchWallet";

export default function BlockLaunchPage() {
  const [form, setForm] = useState({
    name: "",
    symbol: "",
    supply: "1000000000",
    description: "",
    marketingTax: "2",
    liquidityTax: "2",
    blockTax: "1",
    developerTax: "1",
    burnTax: "0",
    maxWallet: "3",
    marketingWallet: "",
    developerWallet: "",
  });

  const [logo, setLogo] = useState("");
  const [reviewed, setReviewed] = useState(false);
  const [error, setError] = useState("");
  const [walletAddress, setWalletAddress] = useState("");
  const [bnbBalance, setBnbBalance] = useState("");
  const [connecting, setConnecting] = useState(false);
  const [launching, setLaunching] = useState(false);
  const [txHash, setTxHash] = useState("");
  const [launchedToken, setLaunchedToken] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const totalTax =
    Number(form.marketingTax || 0) +
    Number(form.liquidityTax || 0) +
    Number(form.blockTax || 0) +
    Number(form.developerTax || 0) +
    Number(form.burnTax || 0);

  const update = (field: string, value: string) => {
    setForm((current) => ({ ...current, [field]: value }));
    setReviewed(false);
    setError("");
    setSuccessMessage("");
    setTxHash("");
    setLaunchedToken("");
  };

  const handleLogo = (file?: File) => {
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setError("Please select a valid image file.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("Please select an image smaller than 5 MB.");
      return;
    }

    setLogo(URL.createObjectURL(file));
    setError("");
  };

  const validateForm = () => {
    if (!form.name.trim() || !form.symbol.trim()) {
      return "Enter your token name and symbol.";
    }

    if (
      !/^\d+$/.test(form.supply) ||
      BigInt(form.supply || "0") <= BigInt(0)
    ) {
      return "Total supply must be a positive whole number.";
    }

    const taxFields = [
      form.marketingTax,
      form.liquidityTax,
      form.blockTax,
      form.developerTax,
      form.burnTax,
    ];

    if (taxFields.some((value) => !/^\d+$/.test(value))) {
      return "Tax percentages must be whole numbers. Decimals are not supported by the contract.";
    }

    if (Number(form.blockTax) < 1) {
      return "$BLOCK reward tax cannot be lower than 1%.";
    }

    if (taxFields.some((value) => Number(value) < 0)) {
      return "Tax percentages cannot be negative.";
    }

    if (totalTax > 60) {
      return "Combined tax cannot exceed the contract limit of 60%.";
    }

    if (!/^\d+$/.test(form.maxWallet)) {
      return "Maximum wallet must be a whole percentage.";
    }

    if (Number(form.maxWallet) < 1 || Number(form.maxWallet) > 100) {
      return "Maximum wallet must be between 1% and 100%.";
    }

    if (!isAddress(form.marketingWallet)) {
      return "Enter a valid marketing wallet address.";
    }

    if (!isAddress(form.developerWallet)) {
      return "Enter a valid developer wallet address.";
    }

    if (
      form.marketingWallet.toLowerCase() === ZeroAddress.toLowerCase() ||
      form.developerWallet.toLowerCase() === ZeroAddress.toLowerCase()
    ) {
      return "Marketing and developer wallets cannot be the zero address.";
    }

    return "";
  };

  const connectWallet = async () => {
    setConnecting(true);
    setError("");

    try {
      const connection = await connectBlockLaunchWallet();
      const balance = await connection.provider.getBalance(
        connection.address
      );

      setWalletAddress(connection.address);
      setBnbBalance(formatEther(balance));
    } catch (err: unknown) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to connect your wallet."
      );
    } finally {
      setConnecting(false);
    }
  };

  const handleReview = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const validationError = validateForm();

    if (validationError) {
      setError(validationError);
      setReviewed(false);
      return;
    }

    setError("");
    setReviewed(true);
    setSuccessMessage("");
  };

  const handleLaunch = async () => {
    const validationError = validateForm();

    if (validationError) {
      setError(validationError);
      setReviewed(false);
      return;
    }

    setLaunching(true);
    setError("");
    setSuccessMessage("");
    setTxHash("");
    setLaunchedToken("");

    try {
      const connection = await connectBlockLaunchWallet();

      setWalletAddress(connection.address);

      const balance = await connection.provider.getBalance(
        connection.address
      );

      setBnbBalance(formatEther(balance));

      const factory = new Contract(
        BLOCK_LAUNCH_FACTORY_ADDRESS,
        BLOCK_LAUNCH_FACTORY_ABI,
        connection.signer
      );

      const launchParams = [
        form.name.trim(),
        form.symbol.trim(),
        BigInt(form.supply),
        BigInt(form.marketingTax),
        BigInt(form.liquidityTax),
        BigInt(form.burnTax),
        BigInt(form.developerTax),
        BigInt(form.blockTax),
        BigInt(form.maxWallet),
        form.marketingWallet,
        form.developerWallet,
      ];

      const launchMethod = factory.getFunction("launchToken");
      const transaction = await launchMethod(launchParams);

      setTxHash(transaction.hash);
      setSuccessMessage(
        "Transaction submitted. Waiting for BNB Smart Chain confirmation..."
      );

      const receipt = await transaction.wait();

      if (!receipt || receipt.status !== 1) {
        throw new Error("The launch transaction failed or was reverted.");
      }

      let tokenAddress = "";

      for (const log of receipt.logs) {
        try {
          const parsed = factory.interface.parseLog(log);

          if (parsed?.name === "TokenLaunched") {
            tokenAddress = String(parsed.args.token);
            break;
          }
        } catch {
          // Ignore logs that do not belong to the factory ABI.
        }
      }

      setLaunchedToken(tokenAddress);
      setSuccessMessage(
        tokenAddress
          ? "Your token has been successfully launched!"
          : "The transaction succeeded. Check BscScan for the TokenLaunched event."
      );

      const updatedBalance = await connection.provider.getBalance(
        connection.address
      );

      setBnbBalance(formatEther(updatedBalance));
    } catch (err: unknown) {
      setError(
        err instanceof Error
          ? err.message
          : "Token launch failed. Please check your wallet and try again."
      );
    } finally {
      setLaunching(false);
    }
  };

  const Field = ({
    label,
    value,
    onChange,
    placeholder,
    type = "text",
    suffix,
    min,
    max,
    step,
  }: {
    label: string;
    value: string;
    onChange: (value: string) => void;
    placeholder?: string;
    type?: string;
    suffix?: string;
    min?: string;
    max?: string;
    step?: string;
  }) => (
    <label className="block">
      <span className="mb-2 block text-sm font-medium text-gray-300">
        {label}
      </span>
      <div className="relative">
        <input
          type={type}
          value={value}
          min={min}
          max={max}
          step={step}
          placeholder={placeholder}
          onChange={(event) => onChange(event.target.value)}
          className="w-full rounded-xl border border-white/10 bg-[#101010] px-4 py-3 text-white outline-none transition focus:border-[#d9a83c]"
          required
        />
        {suffix && (
          <span className="absolute right-4 top-3.5 text-sm text-gray-500">
            {suffix}
          </span>
        )}
      </div>
    </label>
  );

  return (
    <main className="min-h-screen bg-[#080808] text-white">
      <div className="mx-auto max-w-7xl px-5 py-10 md:px-8">
        <div className="mb-10 flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="mb-3 flex items-center gap-2 text-sm font-semibold tracking-[0.2em] text-[#d9a83c]">
              <Rocket size={17} />
              BLOCKSCAN ECOSYSTEM
            </div>
            <h1 className="text-3xl font-bold tracking-tight md:text-5xl">
              BLOCK <span className="text-[#d9a83c]">LAUNCH</span>
            </h1>
            <p className="mt-3 max-w-xl text-gray-400">
              Create and launch your own token with built-in $BLOCK rewards.
            </p>
          </div>

          <div className="flex items-center gap-2 rounded-full border border-[#d9a83c]/30 bg-[#d9a83c]/10 px-4 py-2 text-sm text-[#e6bd65]">
            <ShieldCheck size={17} />
            BNB Smart Chain · Mainnet
          </div>
        </div>

        <div className="mb-7 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/10 bg-[#0e0e0e] p-5">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-[#d9a83c]/10 p-3 text-[#d9a83c]">
              <Wallet size={21} />
            </div>
            <div>
              <div className="font-semibold">Wallet connection</div>
              <div className="mt-1 text-sm text-gray-500">
                {walletAddress
                  ? `${walletAddress.slice(0, 8)}...${walletAddress.slice(-6)} · ${Number(bnbBalance).toFixed(5)} BNB`
                  : "Connect your wallet to launch a token."}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={connectWallet}
            disabled={connecting || launching}
            className="flex items-center justify-center gap-2 rounded-xl border border-[#d9a83c]/40 px-5 py-3 text-sm font-semibold text-[#e6bd65] transition hover:bg-[#d9a83c]/10 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {connecting ? (
              <Loader2 size={17} className="animate-spin" />
            ) : (
              <Wallet size={17} />
            )}
            {connecting
              ? "Connecting..."
              : walletAddress
                ? "Reconnect wallet"
                : "Connect MetaMask"}
          </button>
        </div>

        <div className="grid gap-7 lg:grid-cols-[1fr_340px]">
          <form onSubmit={handleReview} className="space-y-7">
            <section className="rounded-2xl border border-white/10 bg-[#0e0e0e] p-5 md:p-7">
              <div className="mb-6 flex items-center gap-3">
                <div className="rounded-xl bg-[#d9a83c]/10 p-3 text-[#d9a83c]">
                  <Coins size={21} />
                </div>
                <div>
                  <h2 className="text-lg font-bold">Token information</h2>
                  <p className="text-sm text-gray-500">
                    Set up the identity of your token.
                  </p>
                </div>
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <Field
                  label="Token name"
                  value={form.name}
                  onChange={(value) => update("name", value)}
                  placeholder="e.g. Block Finance"
                />

                <Field
                  label="Token symbol"
                  value={form.symbol}
                  onChange={(value) => update("symbol", value.toUpperCase())}
                  placeholder="e.g. BFIN"
                />

                <div className="sm:col-span-2">
                  <Field
                    label="Total supply"
                    type="number"
                    min="1"
                    step="1"
                    value={form.supply}
                    onChange={(value) => update("supply", value)}
                    placeholder="1000000000"
                  />
                  <p className="mt-2 text-xs text-gray-500">
                    Enter the whole-token supply. The contract uses 18 decimals automatically.
                  </p>
                </div>

                <label className="block sm:col-span-2">
                  <span className="mb-2 block text-sm font-medium text-gray-300">
                    Token description
                  </span>
                  <textarea
                    value={form.description}
                    onChange={(event) =>
                      update("description", event.target.value)
                    }
                    rows={3}
                    placeholder="Tell the community about your project..."
                    className="w-full resize-none rounded-xl border border-white/10 bg-[#101010] px-4 py-3 text-white outline-none focus:border-[#d9a83c]"
                  />
                  <span className="mt-2 block text-xs text-gray-500">
                    Display information only. This factory does not store the description on-chain.
                  </span>
                </label>
              </div>

              <div className="mt-6">
                <span className="mb-3 block text-sm font-medium text-gray-300">
                  Token logo
                </span>
                <label className="flex cursor-pointer items-center gap-4 rounded-xl border border-dashed border-white/20 bg-[#101010] p-5 transition hover:border-[#d9a83c]">
                  <div className="flex h-16 w-16 items-center justify-center overflow-hidden rounded-xl border border-white/10 bg-black">
                    {logo ? (
                      <img
                        src={logo}
                        alt="Token logo preview"
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <ImageIcon className="text-gray-500" size={25} />
                    )}
                  </div>
                  <div>
                    <div className="flex items-center gap-2 font-semibold">
                      <Upload size={16} className="text-[#d9a83c]" />
                      Upload token logo
                    </div>
                    <p className="mt-1 text-xs text-gray-500">
                      PNG, JPG or WEBP · Maximum 5 MB
                    </p>
                    <p className="mt-1 text-xs text-gray-600">
                      Preview only. Logo storage is not connected yet.
                    </p>
                  </div>
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    className="hidden"
                    onChange={(event) =>
                      handleLogo(event.target.files?.[0])
                    }
                  />
                </label>
              </div>
            </section>

            <section className="rounded-2xl border border-white/10 bg-[#0e0e0e] p-5 md:p-7">
              <div className="mb-6 flex items-center gap-3">
                <div className="rounded-xl bg-[#d9a83c]/10 p-3 text-[#d9a83c]">
                  <Settings2 size={21} />
                </div>
                <div>
                  <h2 className="text-lg font-bold">Tax configuration</h2>
                  <p className="text-sm text-gray-500">
                    Configure the transaction tax allocations.
                  </p>
                </div>
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <Field
                  label="Marketing tax"
                  type="number"
                  min="0"
                  step="1"
                  suffix="%"
                  value={form.marketingTax}
                  onChange={(value) => update("marketingTax", value)}
                />

                <Field
                  label="Liquidity tax"
                  type="number"
                  min="0"
                  step="1"
                  suffix="%"
                  value={form.liquidityTax}
                  onChange={(value) => update("liquidityTax", value)}
                />

                <div className="relative">
                  <Field
                    label="$BLOCK reward tax"
                    type="number"
                    min="1"
                    step="1"
                    suffix="%"
                    value={form.blockTax}
                    onChange={(value) => update("blockTax", value)}
                  />
                  <div className="mt-2 flex items-center gap-1 text-xs text-[#d9a83c]">
                    <Lock size={12} />
                    Protected minimum: 1%
                  </div>
                </div>

                <Field
                  label="Developer tax"
                  type="number"
                  min="0"
                  step="1"
                  suffix="%"
                  value={form.developerTax}
                  onChange={(value) => update("developerTax", value)}
                />

                <Field
                  label="Burn tax"
                  type="number"
                  min="0"
                  step="1"
                  suffix="%"
                  value={form.burnTax}
                  onChange={(value) => update("burnTax", value)}
                />
              </div>

              <div className="mt-6 flex items-center justify-between rounded-xl border border-[#d9a83c]/20 bg-[#d9a83c]/5 p-4">
                <span className="text-sm text-gray-300">Combined tax</span>
                <span className="text-xl font-bold text-[#e6bd65]">
                  {totalTax.toFixed(0)}%
                </span>
              </div>
              <p className="mt-3 text-xs text-gray-500">
                The deployed contract allows a maximum combined tax of 60%. Tax values must be whole percentages.
              </p>
            </section>

            <section className="rounded-2xl border border-white/10 bg-[#0e0e0e] p-5 md:p-7">
              <h2 className="mb-2 text-lg font-bold">Wallet restrictions</h2>
              <p className="mb-6 text-sm text-gray-500">
                Configure the maximum token holding for each wallet.
              </p>

              <div className="grid gap-5 sm:grid-cols-2">
                <Field
                  label="Maximum wallet"
                  type="number"
                  min="1"
                  max="100"
                  step="1"
                  suffix="%"
                  value={form.maxWallet}
                  onChange={(value) => update("maxWallet", value)}
                />
              </div>
              <p className="mt-3 text-xs text-gray-500">
                Maximum transaction is not included because the deployed contract does not implement that restriction.
              </p>
            </section>

            <section className="rounded-2xl border border-white/10 bg-[#0e0e0e] p-5 md:p-7">
              <div className="mb-6">
                <h2 className="text-lg font-bold">Tax recipient wallets</h2>
                <p className="mt-2 text-sm text-gray-500">
                  Enter the wallets that will receive the marketing and developer allocations.
                </p>
              </div>

              <div className="space-y-5">
                <Field
                  label="Marketing wallet address"
                  value={form.marketingWallet}
                  onChange={(value) => update("marketingWallet", value)}
                  placeholder="0x..."
                />

                <Field
                  label="Developer wallet address"
                  value={form.developerWallet}
                  onChange={(value) => update("developerWallet", value)}
                  placeholder="0x..."
                />
              </div>
            </section>

            {error && (
              <div className="flex items-start gap-3 rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-300">
                <AlertCircle size={18} className="mt-0.5 shrink-0" />
                <span className="break-words">{error}</span>
              </div>
            )}

            {successMessage && (
              <div className="flex items-start gap-3 rounded-xl border border-green-500/30 bg-green-500/10 p-4 text-sm text-green-300">
                <CheckCircle2 size={18} className="mt-0.5 shrink-0" />
                <span>{successMessage}</span>
              </div>
            )}

            {txHash && (
              <div className="rounded-xl border border-white/10 bg-[#101010] p-4">
                <div className="text-sm font-semibold">Launch transaction</div>
                <a
                  href={`https://bscscan.com/tx/${txHash}`}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-2 inline-flex items-center gap-2 break-all text-sm text-[#e6bd65] hover:underline"
                >
                  View transaction on BscScan
                  <ExternalLink size={14} className="shrink-0" />
                </a>
              </div>
            )}

            {launchedToken && (
              <div className="rounded-xl border border-green-500/30 bg-green-500/5 p-5">
                <div className="font-bold text-green-300">
                  Token successfully created
                </div>
                <div className="mt-3 break-all text-sm text-gray-300">
                  {launchedToken}
                </div>
                <a
                  href={`https://bscscan.com/token/${launchedToken}`}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-3 inline-flex items-center gap-2 text-sm text-[#e6bd65] hover:underline"
                >
                  View token on BscScan
                  <ExternalLink size={14} />
                </a>
                <button
                  type="button"
                  onClick={() => navigator.clipboard.writeText(launchedToken)}
                  className="ml-4 mt-3 text-sm text-gray-400 hover:text-white"
                >
                  Copy address
                </button>
              </div>
            )}

            <button
              type="submit"
              disabled={launching || connecting}
              className="flex w-full items-center justify-center gap-3 rounded-xl bg-[#d9a83c] px-6 py-4 font-bold text-black transition hover:bg-[#edc35f] disabled:cursor-not-allowed disabled:opacity-50"
            >
              Review token launch
              <ArrowRight size={19} />
            </button>

            {reviewed && (
              <div className="rounded-2xl border border-[#d9a83c]/30 bg-[#d9a83c]/5 p-5">
                <div className="font-semibold text-[#e6bd65]">
                  <ShieldCheck size={18} className="mr-2 inline" />
                  Configuration validated
                </div>
                <p className="mt-2 text-sm leading-6 text-gray-400">
                  Review your settings carefully. Clicking Launch Token will submit a real transaction to BNB Smart Chain Mainnet and spend BNB on gas.
                </p>
                <button
                  type="button"
                  onClick={handleLaunch}
                  disabled={launching || connecting}
                  className="mt-5 flex w-full items-center justify-center gap-3 rounded-xl bg-[#d9a83c] px-6 py-4 font-bold text-black transition hover:bg-[#edc35f] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {launching ? (
                    <>
                      <Loader2 size={19} className="animate-spin" />
                      Launching token...
                    </>
                  ) : (
                    <>
                      <Rocket size={19} />
                      Launch Token
                    </>
                  )}
                </button>
              </div>
            )}
          </form>

          <aside className="space-y-5">
            <div className="rounded-2xl border border-[#d9a83c]/20 bg-gradient-to-b from-[#17130b] to-[#0e0e0e] p-6">
              <div className="mb-5 flex items-center gap-2 text-sm font-semibold text-[#e6bd65]">
                <ShieldCheck size={18} />
                BLOCK REWARDS
              </div>
              <h3 className="text-2xl font-bold">
                Every launch supports $BLOCK.
              </h3>
              <p className="mt-3 text-sm leading-6 text-gray-400">
                Each token created through BLOCK LAUNCH includes a protected $BLOCK reward allocation.
              </p>
              <div className="mt-6 rounded-xl border border-[#d9a83c]/20 bg-black/30 p-4">
                <div className="text-xs text-gray-500">
                  Minimum reward tax
                </div>
                <div className="mt-1 text-3xl font-bold text-[#e6bd65]">
                  1%
                </div>
                <div className="mt-2 flex items-center gap-2 text-xs text-gray-400">
                  <Lock size={13} />
                  Contract-enforced minimum
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-white/10 bg-[#0e0e0e] p-6">
              <h3 className="mb-5 font-bold">Launch summary</h3>
              <div className="space-y-4 text-sm">
                <div className="flex justify-between gap-3">
                  <span className="text-gray-500">Network</span>
                  <span>BNB Mainnet</span>
                </div>
                <div className="flex justify-between gap-3">
                  <span className="text-gray-500">Token name</span>
                  <span className="max-w-36 truncate">
                    {form.name || "—"}
                  </span>
                </div>
                <div className="flex justify-between gap-3">
                  <span className="text-gray-500">Symbol</span>
                  <span>{form.symbol || "—"}</span>
                </div>
                <div className="flex justify-between gap-3">
                  <span className="text-gray-500">Total supply</span>
                  <span>
                    {Number(form.supply || 0).toLocaleString()}
                  </span>
                </div>
                <div className="flex justify-between gap-3">
                  <span className="text-gray-500">Decimals</span>
                  <span>18</span>
                </div>
                <div className="flex justify-between gap-3">
                  <span className="text-gray-500">Combined tax</span>
                  <span className="text-[#e6bd65]">
                    {totalTax.toFixed(0)}%
                  </span>
                </div>
                <div className="flex justify-between gap-3">
                  <span className="text-gray-500">Max wallet</span>
                  <span>{form.maxWallet}%</span>
                </div>
              </div>

              <div className="mt-6 border-t border-white/10 pt-5 text-xs leading-5 text-gray-500">
                Your wallet pays the network deployment fee. MetaMask will show the transaction and estimated gas before you approve it.
              </div>
            </div>

            <div className="rounded-2xl border border-white/10 bg-[#0e0e0e] p-5">
              <div className="text-xs font-semibold tracking-wider text-gray-500">
                DEPLOYED FACTORY
              </div>
              <div className="mt-3 break-all text-xs leading-5 text-gray-300">
                {BLOCK_LAUNCH_FACTORY_ADDRESS}
              </div>
              <a
                href={`https://bscscan.com/address/${BLOCK_LAUNCH_FACTORY_ADDRESS}`}
                target="_blank"
                rel="noreferrer"
                className="mt-4 inline-flex items-center gap-2 text-sm text-[#e6bd65] hover:underline"
              >
                View factory on BscScan
                <ExternalLink size={14} />
              </a>
            </div>
          </aside>
        </div>

        <footer className="mt-12 border-t border-white/10 pt-6 text-center text-xs text-gray-600">
          BLOCK LAUNCH · POWERED BY BLOCKSCAN
        </footer>
      </div>
    </main>
  );
}
