import { Shield, ArrowRight, CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import logo from '@/assets/loanchain-logo.png';

const Hero = () => {
  const benefits = [
    'Tamper-proof verification',
    'Instant document validation',
    'Cross-institutional trust',
  ];

  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden pt-16">
      {/* Background Effects */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,hsl(200_85%_40%_/_0.15),transparent_50%)]" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_right,hsl(181_69%_45%_/_0.1),transparent_50%)]" />
      
      {/* Grid Pattern */}
      <div 
        className="absolute inset-0 opacity-[0.03]"
        style={{
          backgroundImage: `linear-gradient(hsl(var(--primary)) 1px, transparent 1px),
                           linear-gradient(90deg, hsl(var(--primary)) 1px, transparent 1px)`,
          backgroundSize: '60px 60px',
        }}
      />

      <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">
          {/* Left Content */}
          <div className="text-center lg:text-left animate-fade-up">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 mb-6">
              <Shield className="h-4 w-4 text-primary" />
              <span className="text-sm font-medium text-primary">
                Blockchain-Powered Security
              </span>
            </div>

            <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold leading-tight mb-6">
              Secure Loan Document{' '}
              <span className="gradient-text">Verification</span>{' '}
              on Blockchain
            </h1>

            <p className="text-lg sm:text-xl text-muted-foreground mb-8 max-w-xl mx-auto lg:mx-0">
              LoanChain uses cryptographic hashing and smart contracts to create 
              tamper-proof verification for loan documents. Instant, trustless, immutable.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start mb-10">
              <Button
                size="lg"
                className="gradient-bg text-primary-foreground hover:opacity-90 transition-opacity text-base px-8"
                onClick={() => document.getElementById('upload')?.scrollIntoView({ behavior: 'smooth' })}
              >
                Upload Document
                <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
              <Button
                size="lg"
                variant="outline"
                className="border-primary/30 hover:bg-primary/5 text-base px-8"
                onClick={() => document.getElementById('verify')?.scrollIntoView({ behavior: 'smooth' })}
              >
                Verify Document
              </Button>
            </div>

            <div className="flex flex-wrap gap-4 justify-center lg:justify-start">
              {benefits.map((benefit) => (
                <div key={benefit} className="flex items-center gap-2">
                  <CheckCircle2 className="h-5 w-5 text-accent" />
                  <span className="text-sm text-muted-foreground">{benefit}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Right Content - Animated Logo */}
          <div className="relative flex justify-center lg:justify-end">
            <div className="relative">
              {/* Glow Effect */}
              <div className="absolute inset-0 blur-3xl opacity-30 bg-gradient-to-r from-primary via-secondary to-accent rounded-full scale-150" />
              
              {/* Floating Animation Container */}
              <div className="relative animate-float">
                {/* Outer Ring */}
                <div className="absolute -inset-8 border-2 border-dashed border-primary/20 rounded-full animate-spin" style={{ animationDuration: '30s' }} />
                
                {/* Inner Ring */}
                <div className="absolute -inset-4 border border-secondary/30 rounded-full" />
                
                {/* Logo Container */}
                <div className="relative bg-card/80 backdrop-blur-sm rounded-3xl p-8 shadow-card border border-border/50">
                  <img 
                    src={logo} 
                    alt="LoanChain Logo" 
                    className="w-48 h-48 sm:w-64 sm:h-64 object-contain drop-shadow-xl"
                  />
                </div>

                {/* Floating Elements */}
                <div className="absolute -top-4 -right-4 p-3 bg-accent rounded-xl shadow-glow animate-pulse-slow">
                  <CheckCircle2 className="h-6 w-6 text-accent-foreground" />
                </div>
                <div className="absolute -bottom-4 -left-4 p-3 bg-primary rounded-xl shadow-soft animate-pulse-slow" style={{ animationDelay: '1s' }}>
                  <Shield className="h-6 w-6 text-primary-foreground" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Wave */}
      <div className="absolute bottom-0 left-0 right-0 h-24 bg-gradient-to-t from-background to-transparent" />
    </section>
  );
};

export default Hero;
