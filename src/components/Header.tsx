import { useState } from 'react';
import { Menu, X, Wallet } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { connectWallet, formatAddress, getNetworkName, Web3State, isMetaMaskInstalled } from '@/lib/web3Utils';
import logo from '@/assets/loanchain-logo.png';

interface HeaderProps {
  web3State: Web3State;
  setWeb3State: (state: Web3State) => void;
}

const Header = ({ web3State, setWeb3State }: HeaderProps) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [connecting, setConnecting] = useState(false);

  const handleConnect = async () => {
    if (!isMetaMaskInstalled()) {
      window.open('https://metamask.io/download/', '_blank');
      return;
    }

    setConnecting(true);
    try {
      const state = await connectWallet();
      setWeb3State(state);
    } catch (error: any) {
      console.error('Connection failed:', error.message);
    } finally {
      setConnecting(false);
    }
  };

  const navLinks = [
    { name: 'Features', href: '#features' },
    { name: 'How It Works', href: '#how-it-works' },
    { name: 'Upload', href: '#upload' },
    { name: 'Verify', href: '#verify' },
  ];

  return (
    <header className="fixed top-0 left-0 right-0 z-50 glass-card border-b border-border/50">
      <nav className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          {/* Logo */}
          <a href="/" className="flex items-center gap-2">
            <img src={logo} alt="LoanChain" className="h-10 w-auto" />
            <span className="font-display text-xl font-bold gradient-text hidden sm:block">
              LoanChain
            </span>
          </a>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-8">
            {navLinks.map((link) => (
              <a
                key={link.name}
                href={link.href}
                className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
              >
                {link.name}
              </a>
            ))}
          </div>

          {/* Wallet Connection */}
          <div className="hidden md:flex items-center gap-4">
            {web3State.isConnected ? (
              <div className="flex items-center gap-3 px-4 py-2 rounded-lg bg-accent/50 border border-border">
                <div className="h-2 w-2 rounded-full bg-accent animate-pulse" />
                <div className="flex flex-col">
                  <span className="text-xs text-muted-foreground">
                    {getNetworkName(web3State.chainId || 0)}
                  </span>
                  <span className="text-sm font-medium font-mono">
                    {formatAddress(web3State.address || '')}
                  </span>
                </div>
              </div>
            ) : (
              <Button
                onClick={handleConnect}
                disabled={connecting}
                className="gradient-bg text-primary-foreground hover:opacity-90 transition-opacity"
              >
                <Wallet className="mr-2 h-4 w-4" />
                {connecting ? 'Connecting...' : 'Connect Wallet'}
              </Button>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button
            className="md:hidden p-2 rounded-lg hover:bg-muted transition-colors"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          >
            {mobileMenuOpen ? (
              <X className="h-6 w-6" />
            ) : (
              <Menu className="h-6 w-6" />
            )}
          </button>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden py-4 border-t border-border/50 animate-fade-up">
            <div className="flex flex-col gap-4">
              {navLinks.map((link) => (
                <a
                  key={link.name}
                  href={link.href}
                  className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors px-2 py-2"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  {link.name}
                </a>
              ))}
              {web3State.isConnected ? (
                <div className="flex items-center gap-3 px-4 py-2 rounded-lg bg-accent/50 border border-border">
                  <div className="h-2 w-2 rounded-full bg-accent animate-pulse" />
                  <span className="text-sm font-medium font-mono">
                    {formatAddress(web3State.address || '')}
                  </span>
                </div>
              ) : (
                <Button
                  onClick={handleConnect}
                  disabled={connecting}
                  className="gradient-bg text-primary-foreground"
                >
                  <Wallet className="mr-2 h-4 w-4" />
                  {connecting ? 'Connecting...' : 'Connect Wallet'}
                </Button>
              )}
            </div>
          </div>
        )}
      </nav>
    </header>
  );
};

export default Header;
