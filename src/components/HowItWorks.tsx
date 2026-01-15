import { Upload, Hash, Database, CheckCircle } from 'lucide-react';

const HowItWorks = () => {
  const steps = [
    {
      number: '01',
      icon: Upload,
      title: 'Upload Document',
      description: 'Financial institution uploads the loan document through our secure interface.',
      color: 'primary',
    },
    {
      number: '02',
      icon: Hash,
      title: 'Generate Hash',
      description: 'SHA-256 algorithm creates a unique 64-character cryptographic fingerprint.',
      color: 'secondary',
    },
    {
      number: '03',
      icon: Database,
      title: 'Store on Blockchain',
      description: 'Hash is permanently recorded on Ethereum/Polygon with timestamp and metadata.',
      color: 'primary',
    },
    {
      number: '04',
      icon: CheckCircle,
      title: 'Instant Verification',
      description: 'Any institution can verify document authenticity by comparing hashes.',
      color: 'accent',
    },
  ];

  return (
    <section id="how-it-works" className="py-24 relative overflow-hidden">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <span className="inline-block px-4 py-1.5 rounded-full bg-primary/10 text-primary text-sm font-medium mb-4">
            Simple Process
          </span>
          <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold mb-6">
            How{' '}
            <span className="gradient-text">LoanChain</span>{' '}
            Works
          </h2>
          <p className="text-lg text-muted-foreground">
            From document upload to blockchain verification in four simple steps.
          </p>
        </div>

        {/* Steps */}
        <div className="relative">
          {/* Connection Line */}
          <div className="absolute top-1/2 left-0 right-0 h-0.5 bg-gradient-to-r from-primary via-secondary to-accent hidden lg:block -translate-y-1/2 opacity-30" />
          
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {steps.map((step, index) => (
              <div
                key={step.title}
                className="relative group"
              >
                {/* Step Card */}
                <div className="relative p-6 rounded-2xl bg-card border border-border/50 shadow-soft hover:shadow-card transition-all duration-300 h-full">
                  {/* Step Number */}
                  <div className="absolute -top-4 -left-2 font-display text-6xl font-bold text-primary/10">
                    {step.number}
                  </div>

                  {/* Icon Container */}
                  <div className={`relative inline-flex p-4 rounded-xl mb-6 ${
                    step.color === 'primary' ? 'bg-primary/10 text-primary' :
                    step.color === 'secondary' ? 'bg-secondary/10 text-secondary' :
                    'bg-accent/10 text-accent'
                  }`}>
                    <step.icon className="h-8 w-8" />
                    
                    {/* Pulse Ring */}
                    <div className={`absolute inset-0 rounded-xl animate-ping opacity-20 ${
                      step.color === 'primary' ? 'bg-primary' :
                      step.color === 'secondary' ? 'bg-secondary' :
                      'bg-accent'
                    }`} style={{ animationDuration: '3s', animationDelay: `${index * 0.5}s` }} />
                  </div>

                  {/* Content */}
                  <h3 className="font-display text-xl font-semibold mb-3">
                    {step.title}
                  </h3>
                  <p className="text-muted-foreground leading-relaxed">
                    {step.description}
                  </p>
                </div>

                {/* Arrow (visible on lg) */}
                {index < steps.length - 1 && (
                  <div className="hidden lg:flex absolute top-1/2 -right-4 transform -translate-y-1/2 z-10">
                    <div className="w-8 h-8 rounded-full gradient-bg flex items-center justify-center text-primary-foreground shadow-lg">
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                      </svg>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Bottom CTA */}
        <div className="mt-16 p-8 rounded-2xl bg-gradient-to-r from-primary/10 via-secondary/10 to-accent/10 border border-border/50 text-center">
          <h3 className="font-display text-2xl font-semibold mb-3">
            Ready to Get Started?
          </h3>
          <p className="text-muted-foreground mb-6 max-w-xl mx-auto">
            Connect your MetaMask wallet and start verifying loan documents on the blockchain today.
          </p>
          <div className="flex flex-wrap gap-4 justify-center">
            <a 
              href="#upload"
              className="inline-flex items-center px-6 py-3 rounded-lg gradient-bg text-primary-foreground font-medium hover:opacity-90 transition-opacity"
            >
              Start Uploading
            </a>
            <a 
              href="#verify"
              className="inline-flex items-center px-6 py-3 rounded-lg border border-primary/30 font-medium hover:bg-primary/5 transition-colors"
            >
              Verify Document
            </a>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HowItWorks;
