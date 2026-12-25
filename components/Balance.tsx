"use client";

import { useEffect, useState } from "react";

const RPC_URLS = {
  op: "https://sepolia.optimism.io",
  arb: "https://sepolia-rollup.arbitrum.io/rpc",
};

const ETH_PER_TXN = 0.0000312453;

async function getBalance(url: string, address: string, signal: AbortSignal) {
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      jsonrpc: "2.0",
      id: 1,
      method: "eth_getBalance",
      params: [address, "latest"],
    }),
    signal,
  });
  const { result, error } = await res.json();
  if (!result) throw new Error(error?.message ?? `RPC returned ${res.status}`);
  return BigInt(result);
}

/** Wei to a decimal ETH string, without losing precision. */
function formatEther(wei: bigint) {
  const digits = wei.toString().padStart(19, "0");
  const fraction = digits.slice(-18).replace(/0+$/, "");
  return digits.slice(0, -18) + (fraction && `.${fraction}`);
}

const Balance = ({
  network,
  address,
}: {
  network: keyof typeof RPC_URLS;
  address: string;
}) => {
  const [bal, setBal] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    getBalance(RPC_URLS[network], address, controller.signal)
      .then((wei) => {
        setBal(formatEther(wei));
        setFailed(false);
      })
      .catch((error) => {
        if (controller.signal.aborted) return;
        console.error("Failed to load balance:", error);
        setFailed(true);
      });
    return () => controller.abort();
  }, [network, address]);

  if (failed) return <>unavailable</>;
  if (bal === null) return <>loading…</>;

  return (
    <>
      {bal} ETH, good for {Math.floor(parseFloat(bal) / ETH_PER_TXN)} txns.
    </>
  );
};

export default Balance;
