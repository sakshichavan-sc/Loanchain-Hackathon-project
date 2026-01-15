import { useState } from 'react';
import Header from '@/components/Header';
import Hero from '@/components/Hero';
import Features from '@/components/Features';
import HowItWorks from '@/components/HowItWorks';
import DocumentUpload from '@/components/DocumentUpload';
import DocumentVerify from '@/components/DocumentVerify';
import Footer from '@/components/Footer';
import { Web3State } from '@/lib/web3Utils';

const Index = () => {
  const [web3State, setWeb3State] = useState<Web3State>({
    isConnected: false,
    address: null,
    chainId: null,
    provider: null,
    signer: null,
  });

  return (
    <div className="min-h-screen bg-background">
      <Header web3State={web3State} setWeb3State={setWeb3State} />
      <main>
        <Hero />
        <Features />
        <HowItWorks />
        <DocumentUpload web3State={web3State} />
        <DocumentVerify web3State={web3State} />
      </main>
      <Footer />
    </div>
  );
};

export default Index;
