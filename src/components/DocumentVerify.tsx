import { useState, useCallback } from 'react';
import { Search, Upload, FileText, Check, X, Loader2, AlertCircle, Clock, Building2, ExternalLink } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { generateFileHash, isValidHash, formatTimestamp } from '@/lib/hashUtils';
import { Web3State, formatAddress, hashToBytes32, getContract, LOANCHAIN_CONTRACT_ADDRESS } from '@/lib/web3Utils';
import { ethers } from 'ethers';

interface DocumentVerifyProps {
  web3State: Web3State;
}

interface VerificationResult {
  exists: boolean;
  uploader?: string;
  timestamp?: number;
  documentType?: string;
  documentId?: string;
}

const DocumentVerify = ({ web3State }: DocumentVerifyProps) => {
  const [file, setFile] = useState<File | null>(null);
  const [manualHash, setManualHash] = useState('');
  const [generatedHash, setGeneratedHash] = useState('');
  const [isHashing, setIsHashing] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const [result, setResult] = useState<VerificationResult | null>(null);
  const [error, setError] = useState('');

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
    setGeneratedHash('');
    setResult(null);
    setError('');
    setIsHashing(true);

    try {
      const fileHash = await generateFileHash(selectedFile);
      setGeneratedHash(fileHash);
    } catch (err) {
      console.error('Error generating hash:', err);
      setError('Failed to generate document hash');
    } finally {
      setIsHashing(false);
    }
  };

  const verifyHash = async (hashToVerify: string) => {
    if (!hashToVerify) {
      setError('Please provide a hash to verify');
      return;
    }

    if (!isValidHash(hashToVerify)) {
      setError('Invalid hash format. SHA-256 hash should be 64 hexadecimal characters.');
      return;
    }

    setIsVerifying(true);
    setResult(null);
    setError('');

    try {
      // Get a read-only provider for verification (doesn't require wallet)
      let provider: ethers.Provider;
      
      if (web3State.provider) {
        provider = web3State.provider;
      } else if (typeof window !== 'undefined' && window.ethereum) {
        provider = new ethers.BrowserProvider(window.ethereum);
      } else {
        // Use public RPC for Polygon Amoy testnet
        provider = new ethers.JsonRpcProvider('https://rpc-amoy.polygon.technology');
      }

      const contract = new ethers.Contract(
        LOANCHAIN_CONTRACT_ADDRESS,
        [
          "function verifyDocument(bytes32 documentHash) external view returns (bool exists, address uploader, uint256 timestamp, string memory documentType, string memory documentId)",
          "function isDocumentRegistered(bytes32 documentHash) external view returns (bool)"
        ],
        provider
      );

      const bytes32Hash = hashToBytes32(hashToVerify);
      
      console.log('Verifying document on blockchain...');
      console.log('Contract Address:', LOANCHAIN_CONTRACT_ADDRESS);
      console.log('Document Hash:', bytes32Hash);

      const [exists, uploader, timestamp, documentType, documentId] = await contract.verifyDocument(bytes32Hash);
      
      console.log('Verification result:', { exists, uploader, timestamp: Number(timestamp), documentType, documentId });

      if (exists) {
        setResult({
          exists: true,
          uploader: uploader,
          timestamp: Number(timestamp),
          documentType: documentType,
          documentId: documentId,
        });
      } else {
        setResult({
          exists: false,
        });
      }
    } catch (err: any) {
      console.error('Error verifying:', err);
      
      let errorMessage = 'Failed to verify document';
      if (err.message?.includes('network')) {
        errorMessage = 'Network error - please check your connection';
      } else if (err.message) {
        errorMessage = err.message.slice(0, 100);
      }
      
      setError(errorMessage);
    } finally {
      setIsVerifying(false);
    }
  };

  const getDocumentTypeName = (type: string) => {
    const types: Record<string, string> = {
      identity: 'Identity Proof',
      income: 'Income Proof',
      address: 'Address Proof',
      property: 'Property Document',
      employment: 'Employment Letter',
      bank_statement: 'Bank Statement',
      other: 'Other Document',
    };
    return types[type] || type;
  };

  const getExplorerAddressUrl = (address: string) => {
    const chainId = web3State.chainId || 80002;
    if (chainId === 80002) {
      return `https://amoy.polygonscan.com/address/${address}`;
    } else if (chainId === 137) {
      return `https://polygonscan.com/address/${address}`;
    }
    return `https://amoy.polygonscan.com/address/${address}`;
  };

  return (
    <section id="verify" className="py-24 relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-secondary/5 to-transparent" />
      
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="max-w-3xl mx-auto">
          {/* Header */}
          <div className="text-center mb-12">
            <span className="inline-block px-4 py-1.5 rounded-full bg-secondary/10 text-secondary text-sm font-medium mb-4">
              Document Verification
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-bold mb-4">
              Verify Document{' '}
              <span className="gradient-text">Authenticity</span>
            </h2>
            <p className="text-muted-foreground">
              Check if a document has been registered on the blockchain and verify its integrity.
            </p>
          </div>

          {/* Verify Card */}
          <div className="p-6 lg:p-8 rounded-2xl bg-card border border-border/50 shadow-card">
            <Tabs defaultValue="file" className="w-full">
              <TabsList className="grid w-full grid-cols-2 mb-6">
                <TabsTrigger value="file" className="flex items-center gap-2">
                  <Upload className="h-4 w-4" />
                  Upload File
                </TabsTrigger>
                <TabsTrigger value="hash" className="flex items-center gap-2">
                  <Search className="h-4 w-4" />
                  Enter Hash
                </TabsTrigger>
              </TabsList>

              {/* File Upload Tab */}
              <TabsContent value="file">
                <div
                  className={`relative border-2 border-dashed rounded-xl p-8 text-center transition-all ${
                    dragActive 
                      ? 'border-secondary bg-secondary/5' 
                      : 'border-border hover:border-secondary/50 hover:bg-muted/50'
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
                    <div className="p-4 rounded-full bg-secondary/10">
                      <Search className="h-8 w-8 text-secondary" />
                    </div>
                    <div>
                      <p className="font-medium mb-1">
                        Drop document to verify
                      </p>
                      <p className="text-sm text-muted-foreground">
                        We'll generate its hash and check the blockchain
                      </p>
                    </div>
                  </div>
                </div>

                {/* File Info */}
                {file && (
                  <div className="mt-6 p-4 rounded-lg bg-muted/50 flex items-center gap-4">
                    <div className="p-2 rounded-lg bg-secondary/10">
                      <FileText className="h-5 w-5 text-secondary" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium truncate">{file.name}</p>
                      <p className="text-sm text-muted-foreground font-mono">
                        {generatedHash ? `Hash: ${generatedHash.slice(0, 16)}...` : 'Generating hash...'}
                      </p>
                    </div>
                    {isHashing && (
                      <Loader2 className="h-5 w-5 animate-spin text-secondary" />
                    )}
                  </div>
                )}

                {generatedHash && (
                  <Button
                    className="w-full mt-4 bg-secondary text-secondary-foreground hover:bg-secondary/90"
                    size="lg"
                    onClick={() => verifyHash(generatedHash)}
                    disabled={isVerifying}
                  >
                    {isVerifying ? (
                      <>
                        <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                        Verifying on Blockchain...
                      </>
                    ) : (
                      <>
                        <Search className="mr-2 h-5 w-5" />
                        Verify Document
                      </>
                    )}
                  </Button>
                )}
              </TabsContent>

              {/* Manual Hash Tab */}
              <TabsContent value="hash">
                <div>
                  <Label className="text-sm font-medium mb-2 block">
                    Document Hash (SHA-256)
                  </Label>
                  <Input
                    value={manualHash}
                    onChange={(e) => setManualHash(e.target.value)}
                    placeholder="Enter 64-character SHA-256 hash"
                    className="font-mono text-sm"
                  />
                  <p className="text-xs text-muted-foreground mt-2">
                    Paste the SHA-256 hash of the document you want to verify
                  </p>
                </div>

                <Button
                  className="w-full mt-6 bg-secondary text-secondary-foreground hover:bg-secondary/90"
                  size="lg"
                  onClick={() => verifyHash(manualHash)}
                  disabled={isVerifying || !manualHash}
                >
                  {isVerifying ? (
                    <>
                      <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                      Verifying on Blockchain...
                    </>
                  ) : (
                    <>
                      <Search className="mr-2 h-5 w-5" />
                      Verify Hash
                    </>
                  )}
                </Button>
              </TabsContent>
            </Tabs>

            {/* Error Message */}
            {error && (
              <div className="mt-6 p-4 rounded-lg bg-destructive/10 text-destructive flex items-start gap-3">
                <AlertCircle className="h-5 w-5 shrink-0 mt-0.5" />
                <p className="text-sm">{error}</p>
              </div>
            )}

            {/* Verification Result */}
            {result && (
              <div className={`mt-6 p-6 rounded-xl border-2 ${
                result.exists 
                  ? 'bg-accent/5 border-accent/30' 
                  : 'bg-destructive/5 border-destructive/30'
              }`}>
                <div className="flex items-center gap-4 mb-4">
                  {result.exists ? (
                    <>
                      <div className="p-3 rounded-full bg-accent/20">
                        <Check className="h-8 w-8 text-accent" />
                      </div>
                      <div>
                        <h3 className="font-display text-xl font-semibold text-accent">
                          Document Verified ✓
                        </h3>
                        <p className="text-sm text-muted-foreground">
                          This document is registered on the blockchain
                        </p>
                      </div>
                    </>
                  ) : (
                    <>
                      <div className="p-3 rounded-full bg-destructive/20">
                        <X className="h-8 w-8 text-destructive" />
                      </div>
                      <div>
                        <h3 className="font-display text-xl font-semibold text-destructive">
                          Not Found
                        </h3>
                        <p className="text-sm text-muted-foreground">
                          This document hash is not registered on the blockchain
                        </p>
                      </div>
                    </>
                  )}
                </div>

                {result.exists && (
                  <div className="space-y-3 pt-4 border-t border-border/50">
                    <div className="flex items-center gap-3">
                      <Building2 className="h-4 w-4 text-muted-foreground" />
                      <span className="text-sm text-muted-foreground">Registered by:</span>
                      <a
                        href={getExplorerAddressUrl(result.uploader || '')}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-sm font-mono font-medium text-primary hover:underline inline-flex items-center gap-1"
                      >
                        {formatAddress(result.uploader || '')}
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    </div>
                    <div className="flex items-center gap-3">
                      <Clock className="h-4 w-4 text-muted-foreground" />
                      <span className="text-sm text-muted-foreground">Timestamp:</span>
                      <span className="text-sm font-medium">
                        {formatTimestamp(result.timestamp || 0)}
                      </span>
                    </div>
                    <div className="flex items-center gap-3">
                      <FileText className="h-4 w-4 text-muted-foreground" />
                      <span className="text-sm text-muted-foreground">Type:</span>
                      <span className="text-sm font-medium">
                        {getDocumentTypeName(result.documentType || '')}
                      </span>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-sm text-muted-foreground ml-7">Reference:</span>
                      <span className="text-sm font-mono font-medium">
                        {result.documentId}
                      </span>
                    </div>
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

export default DocumentVerify;