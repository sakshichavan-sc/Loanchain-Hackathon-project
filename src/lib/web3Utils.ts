import { ethers } from 'ethers';

// Deployed LoanChain Contract Address (Polygon Amoy Testnet)
export const LOANCHAIN_CONTRACT_ADDRESS = '0x40b185d8c1e7124d829f2cD74530D4051c1295eD';

// Contract ABI (Application Binary Interface)
export const LOANCHAIN_ABI = [
  "function storeDocument(bytes32 documentHash, string memory documentType, string memory documentId) external",
  "function verifyDocument(bytes32 documentHash) external view returns (bool exists, address uploader, uint256 timestamp, string memory documentType, string memory documentId)",
  "function getDocumentsByUploader(address uploader) external view returns (bytes32[] memory)",
  "function isDocumentRegistered(bytes32 documentHash) external view returns (bool)",
  "event DocumentStored(bytes32 indexed documentHash, address indexed uploader, uint256 timestamp, string documentType, string documentId)"
];

export interface DocumentRecord {
  exists: boolean;
  uploader: string;
  timestamp: number;
  documentType: string;
  documentId: string;
}

export interface Web3State {
  isConnected: boolean;
  address: string | null;
  chainId: number | null;
  provider: ethers.BrowserProvider | null;
  signer: ethers.JsonRpcSigner | null;
}

/**
 * Check if MetaMask is installed
 */
export const isMetaMaskInstalled = (): boolean => {
  return typeof window !== 'undefined' && typeof window.ethereum !== 'undefined';
};

/**
 * Connect to MetaMask wallet
 */
export const connectWallet = async (): Promise<Web3State> => {
  if (!isMetaMaskInstalled()) {
    throw new Error('MetaMask is not installed. Please install it to continue.');
  }

  try {
    const provider = new ethers.BrowserProvider(window.ethereum);
    const accounts = await provider.send('eth_requestAccounts', []);
    const signer = await provider.getSigner();
    const network = await provider.getNetwork();

    return {
      isConnected: true,
      address: accounts[0],
      chainId: Number(network.chainId),
      provider,
      signer,
    };
  } catch (error: any) {
    if (error.code === 4001) {
      throw new Error('Connection rejected by user');
    }
    throw error;
  }
};

/**
 * Get contract instance
 */
export const getContract = (
  contractAddress: string,
  signer: ethers.JsonRpcSigner
): ethers.Contract => {
  return new ethers.Contract(contractAddress, LOANCHAIN_ABI, signer);
};

/**
 * Convert hash string to bytes32
 */
export const hashToBytes32 = (hash: string): string => {
  // Ensure hash has 0x prefix
  return hash.startsWith('0x') ? hash : `0x${hash}`;
};

/**
 * Format address for display
 */
export const formatAddress = (address: string): string => {
  return `${address.slice(0, 6)}...${address.slice(-4)}`;
};

/**
 * Get network name from chain ID
 */
export const getNetworkName = (chainId: number): string => {
  const networks: Record<number, string> = {
    1: 'Ethereum Mainnet',
    5: 'Goerli Testnet',
    11155111: 'Sepolia Testnet',
    137: 'Polygon Mainnet',
    80001: 'Mumbai Testnet',
    80002: 'Amoy Testnet',
  };
  return networks[chainId] || `Chain ID: ${chainId}`;
};

// Type declaration for window.ethereum
declare global {
  interface Window {
    ethereum?: any;
  }
}
