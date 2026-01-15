import { useState, useCallback } from 'react';
import { Upload, FileText, Copy, Check, Loader2, AlertCircle, ExternalLink } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { generateFileHash } from '@/lib/hashUtils';
import { Web3State, hashToBytes32, getContract, LOANCHAIN_CONTRACT_ADDRESS } from '@/lib/web3Utils';

interface DocumentUploadProps {
  web3State: Web3State;
}

const documentTypes = [
  { value: 'identity', label: 'Identity Proof (Aadhaar, PAN, Passport)' },
  { value: 'income', label: 'Income Proof (Salary Slip, ITR)' },
  { value: 'address', label: 'Address Proof (Utility Bill, Bank Statement)' },
  { value: 'property', label: 'Property Documents' },
  { value: 'employment', label: 'Employment Letter' },
  { value: 'bank_statement', label: 'Bank Statement' },
  { value: 'other', label: 'Other Document' },
];

interface TransactionResult {
  hash: string;
  blockNumber: number;
}

const DocumentUpload = ({ web3State }: DocumentUploadProps) => {
  const [file, setFile] = useState<File | null>(null);
  const [documentType, setDocumentType] = useState('');
  const [documentId, setDocumentId] = useState('');
  const [hash, setHash] = useState('');
  const [isHashing, setIsHashing] = useState(false);
  const [isStoring, setIsStoring] = useState(false);
  const [copied, setCopied] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const [storeStatus, setStoreStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [statusMessage, setStatusMessage] = useState('');
  const [txResult, setTxResult] = useState<TransactionResult | null>(null);

  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0]);
    }
  }, []);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      processFile(e.target.files[0]);
    }
  };

  const processFile = async (selectedFile: File) => {
    setFile(selectedFile);
    setHash('');
    setStoreStatus('idle');
    setTxResult(null);
    setIsHashing(true);

    try {
      const fileHash = await generateFileHash(selectedFile);
      setHash(fileHash);
    } catch (error) {
      console.error('Error generating hash:', error);
      setStatusMessage('Failed to generate document hash');
      setStoreStatus('error');
    } finally {
      setIsHashing(false);
    }
  };

  const copyHash = () => {
    navigator.clipboard.writeText(hash);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleStoreOnBlockchain = async () => {
    if (!web3State.isConnected || !web3State.signer) {
      setStatusMessage('Please connect your wallet first');
      setStoreStatus('error');
      return;
    }

    if (!hash || !documentType || !documentId) {
      setStatusMessage('Please fill in all fields');
      setStoreStatus('error');
      return;
    }

    setIsStoring(true);
    setStoreStatus('idle');
    setTxResult(null);

    try {
      const contract = getContract(LOANCHAIN_CONTRACT_ADDRESS, web3State.signer);
      const bytes32Hash = hashToBytes32(hash);
      
      console.log('Storing document on blockchain...');
      console.log('Contract Address:', LOANCHAIN_CONTRACT_ADDRESS);
      console.log('Document Hash:', bytes32Hash);
      console.log('Document Type:', documentType);
      console.log('Document ID:', documentId);
      
      const tx = await contract.storeDocument(bytes32Hash, documentType, documentId);
      console.log('Transaction submitted:', tx.hash);
      
      setStatusMessage(`Transaction submitted! Waiting for confirmation...`);
      
      const receipt = await tx.wait();
      console.log('Transaction confirmed:', receipt);
      
      setTxResult({
        hash: tx.hash,
        blockNumber: receipt.blockNumber,
      });
      
      setStatusMessage(`Document hash stored successfully on blockchain!`);
      setStoreStatus('success');
    } catch (error: any) {
      console.error('Error storing on blockchain:', error);
      
      let errorMessage = 'Failed to store on blockchain';
      if (error.code === 'ACTION_REJECTED') {
        errorMessage = 'Transaction rejected by user';
      } else if (error.code === 'INSUFFICIENT_FUNDS') {
        errorMessage = 'Insufficient funds for gas fees';
      } else if (error.message?.includes('execution reverted')) {
        errorMessage = 'Transaction reverted - you may not be authorized or document already exists';
      } else if (error.message) {
        errorMessage = error.message.slice(0, 100);
      }
      
      setStatusMessage(errorMessage);
      setStoreStatus('error');
    } finally {
      setIsStoring(false);
    }
  };

  const getExplorerUrl = (txHash: string) => {
    const chainId = web3State.chainId;
    if (chainId === 80002) {
      return `https://amoy.polygonscan.com/tx/${txHash}`;
    } else if (chainId === 137) {
      return `https://polygonscan.com/tx/${txHash}`;
    } else if (chainId === 1) {
      return `https://etherscan.io/tx/${txHash}`;
    } else if (chainId === 11155111) {
      return `https://sepolia.etherscan.io/tx/${txHash}`;
    }
    return `https://amoy.polygonscan.com/tx/${txHash}`;
  };

  return (
    <section id="upload" className="py-24 relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-primary/5 to-transparent" />
      
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="max-w-3xl mx-auto">
          {/* Header */}
          <div className="text-center mb-12">
            <span className="inline-block px-4 py-1.5 rounded-full bg-primary/10 text-primary text-sm font-medium mb-4">
              Document Registration
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-bold mb-4">
              Upload & Store{' '}
              <span className="gradient-text">Document Hash</span>
            </h2>
            <p className="text-muted-foreground">
              Generate SHA-256 hash from your document and store it on the blockchain.
            </p>
          </div>

          {/* Upload Card */}
          <div className="p-6 lg:p-8 rounded-2xl bg-card border border-border/50 shadow-card">
            {/* Drop Zone */}
            <div
              className={`relative border-2 border-dashed rounded-xl p-8 text-center transition-all ${
                dragActive 
                  ? 'border-primary bg-primary/5' 
                  : 'border-border hover:border-primary/50 hover:bg-muted/50'
              }`}
              onDragEnter={handleDrag}
              onDragLeave={handleDrag}
              onDragOver={handleDrag}
              onDrop={handleDrop}
            >
              <input
                type="file"
                onChange={handleFileChange}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
              />
              
              <div className="flex flex-col items-center gap-4">
                <div className="p-4 rounded-full bg-primary/10">
                  <Upload className="h-8 w-8 text-primary" />
                </div>
                <div>
                  <p className="font-medium mb-1">
                    Drag & drop your document here
                  </p>
                  <p className="text-sm text-muted-foreground">
                    or click to browse (PDF, DOC, DOCX, JPG, PNG)
                  </p>
                </div>
              </div>
            </div>

            {/* File Info */}
            {file && (
              <div className="mt-6 p-4 rounded-lg bg-muted/50 flex items-center gap-4">
                <div className="p-2 rounded-lg bg-primary/10">
                  <FileText className="h-5 w-5 text-primary" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium truncate">{file.name}</p>
                  <p className="text-sm text-muted-foreground">
                    {(file.size / 1024).toFixed(2)} KB
                  </p>
                </div>
                {isHashing && (
                  <Loader2 className="h-5 w-5 animate-spin text-primary" />
                )}
              </div>
            )}

            {/* Hash Display */}
            {hash && (
              <div className="mt-6">
                <Label className="text-sm font-medium mb-2 block">
                  SHA-256 Document Hash
                </Label>
                <div className="flex gap-2">
                  <div className="flex-1 p-3 rounded-lg bg-muted font-mono text-sm break-all">
                    {hash}
                  </div>
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={copyHash}
                    className="shrink-0"
                  >
                    {copied ? (
                      <Check className="h-4 w-4 text-accent" />
                    ) : (
                      <Copy className="h-4 w-4" />
                    )}
                  </Button>
                </div>
              </div>
            )}

            {/* Document Details */}
            {hash && (
              <div className="mt-6 grid sm:grid-cols-2 gap-4">
                <div>
                  <Label className="text-sm font-medium mb-2 block">
                    Document Type
                  </Label>
                  <Select value={documentType} onValueChange={setDocumentType}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select type" />
                    </SelectTrigger>
                    <SelectContent>
                      {documentTypes.map((type) => (
                        <SelectItem key={type.value} value={type.value}>
                          {type.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label className="text-sm font-medium mb-2 block">
                    Document ID / Reference
                  </Label>
                  <Input
                    value={documentId}
                    onChange={(e) => setDocumentId(e.target.value)}
                    placeholder="e.g., LOAN-2025-001"
                  />
                </div>
              </div>
            )}

            {/* Store Button */}
            {hash && (
              <div className="mt-6">
                <Button
                  className="w-full gradient-bg text-primary-foreground hover:opacity-90"
                  size="lg"
                  onClick={handleStoreOnBlockchain}
                  disabled={isStoring || !web3State.isConnected}
                >
                  {isStoring ? (
                    <>
                      <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                      Storing on Blockchain...
                    </>
                  ) : !web3State.isConnected ? (
                    'Connect Wallet to Store'
                  ) : (
                    'Store Hash on Blockchain'
                  )}
                </Button>
              </div>
            )}

            {/* Status Message */}
            {storeStatus !== 'idle' && (
              <div className={`mt-4 p-4 rounded-lg flex flex-col gap-3 ${
                storeStatus === 'success' 
                  ? 'bg-accent/10 text-accent' 
                  : 'bg-destructive/10 text-destructive'
              }`}>
                <div className="flex items-start gap-3">
                  {storeStatus === 'success' ? (
                    <Check className="h-5 w-5 shrink-0 mt-0.5" />
                  ) : (
                    <AlertCircle className="h-5 w-5 shrink-0 mt-0.5" />
                  )}
                  <p className="text-sm">{statusMessage}</p>
                </div>
                
                {txResult && (
                  <div className="ml-8 space-y-2 text-sm">
                    <p>
                      <span className="text-muted-foreground">Block:</span>{' '}
                      <span className="font-mono">{txResult.blockNumber}</span>
                    </p>
                    <a
                      href={getExplorerUrl(txResult.hash)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-primary hover:underline"
                    >
                      View on Explorer <ExternalLink className="h-3 w-3" />
                    </a>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};

export default DocumentUpload;