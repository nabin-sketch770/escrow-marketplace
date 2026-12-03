import { BrowserProvider } from "ethers";

export const getProvider = () => {
  if (typeof window === "undefined" || !window.ethereum) {
    return null;
  }

  return new BrowserProvider(window.ethereum);
};

export const getSigner = async () => {
  const provider = getProvider();

  if (!provider) {
    return null;
  }

  await provider.send("eth_requestAccounts", []);

  return await provider.getSigner();
};