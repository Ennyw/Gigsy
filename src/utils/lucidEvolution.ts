import { CML, Lucid, Koios } from "@lucid-evolution/lucid";
import { NETWORK, NETWORK_ID, KOIOS_URL, WRONG_NETWORK_MESSAGE } from "../config/network";

// The network (Preprod by default) and chain API come from src/config/network.ts.
export { NETWORK };

export const SUPPORTED_WALLETS = [
  { name: "lace", displayName: "Lace", icon: "/lace.png" },
  { name: "eternl", displayName: "Eternl", icon: "/eternl.png" },
  { name: "vespr", displayName: "Vespr", icon: "/vespr.png" },
  { name: "nami", displayName: "Nami", icon: "/logo192.png" },
];

export const getInstalledWallets = () => {
  if (typeof window === "undefined" || !window.cardano) return [];
  return SUPPORTED_WALLETS.filter((w) => window.cardano && window.cardano[w.name]);
};

/** Lovelace in a CIP-30 getBalance() result (a CBOR-encoded Value). */
export const lovelaceFromCborValue = (cborHex: string): string => {
  try {
    return CML.Value.from_cbor_hex(cborHex).coin().toString();
  } catch {
    return "0";
  }
};

/**
 * Connects through CIP-30 only: enabling the wallet, checking its network and
 * reading the address and balance need no chain API. Lucid (which does) is
 * started later by lucidForWallet, when a transaction is built.
 */
export const connectWallet = async (walletName: string) => {
  const provider = window.cardano?.[walletName];
  if (!provider) throw new Error(`${walletName} is not installed in this browser.`);

  let walletApi: any;
  try {
    walletApi = await provider.enable();
  } catch {
    throw new Error("The wallet did not allow the connection. Approve it in the wallet pop-up and try again.");
  }

  if ((await walletApi.getNetworkId()) !== NETWORK_ID) throw new Error(WRONG_NETWORK_MESSAGE);

  // Prefer the change address; fall back to the first used or unused one.
  const hex: string | undefined =
    (await walletApi.getChangeAddress?.()) ||
    (await walletApi.getUsedAddresses?.())?.[0] ||
    (await walletApi.getUnusedAddresses?.())?.[0];
  if (!hex) throw new Error("The wallet did not share an address.");
  const address = CML.Address.from_hex(hex).to_bech32();

  const balance = lovelaceFromCborValue(await walletApi.getBalance());
  return { walletApi, address, balance };
};

/** A Lucid instance using the chain API and this wallet, for building transactions. */
export const lucidForWallet = async (walletApi: any) => {
  let lucid;
  try {
    lucid = await Lucid(new Koios(KOIOS_URL), NETWORK);
  } catch (error) {
    console.error("Lucid could not start:", error);
    throw new Error("Could not reach the Cardano chain API. Try again in a minute.");
  }
  lucid.selectWallet.fromAPI(walletApi);
  return lucid;
};
