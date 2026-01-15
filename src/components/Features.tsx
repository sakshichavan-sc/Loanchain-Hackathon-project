import { 
  Shield, 
  FileCheck, 
  Zap, 
  Lock, 
  Building2, 
  Fingerprint 
} from 'lucide-react';

const Features = () => {
  const features = [
    {
      icon: Fingerprint,
      title: 'SHA-256 Hashing',
      description: 'Generate unique cryptographic fingerprints for each document. Even a single character change creates a completely different hash.',
      color: 'primary',
    },
    {
      icon: Shield,
      title: 'Blockchain Storage',
      description: 'Document hashes are stored on Ethereum/Polygon blockchain, making them immutable and tamper-proof forever.',
      color: 'secondary',
    },
    {
      icon: Zap,
      title: 'Instant Verification',
      description: 'Verify document authenticity in seconds. No more waiting for manual checks or phone calls between institutions.',
      color: 'accent',
    },
    {
      icon: Lock,
      title: 'Privacy Preserved',
      description: 'We never store actual documents on-chain. Only cryptographic hashes – your sensitive data stays private.',
      color: 'primary',
    },
    {
      icon: Building2,
      title: 'Institution Network',
      description: 'Banks and NBFCs can share verification status without sharing sensitive data. True inter-institutional trust.',
      color: 'secondary',
    },
    {
      icon: FileCheck,
      title: 'Tamper Detection',
      description: 'Any document modification, no matter how small, will be immediately detected through hash mismatch.',
      color: 'accent',
    },
  ];

  const getColorClasses = (color: string) => {
    switch (color) {
      case 'primary':
        return 'bg-primary/10 text-primary border-primary/20';
      case 'secondary':
        return 'bg-secondary/10 text-secondary border-secondary/20';
      case 'accent':
        return 'bg-accent/10 text-accent border-accent/20';
      default:
        return 'bg-muted text-muted-foreground border-border';
    }
  };

  return (
    <section id="features" className="py-24 relative overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-muted/30 to-transparent" />
      
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <span className="inline-block px-4 py-1.5 rounded-full bg-secondary/10 text-secondary text-sm font-medium mb-4">
            Core Features
          </span>
          <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold mb-6">
            Why Choose{' '}
            <span className="gradient-text">LoanChain</span>?
          </h2>
          <p className="text-lg text-muted-foreground">
            Built on proven blockchain technology, LoanChain provides unparalleled security 
            and efficiency for loan document verification.
          </p>
        </div>

        {/* Features Grid */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
          {features.map((feature, index) => (
            <div
              key={feature.title}
              className="group relative p-6 lg:p-8 rounded-2xl bg-card border border-border/50 shadow-soft hover:shadow-card transition-all duration-300 hover:-translate-y-1"
              style={{ animationDelay: `${index * 100}ms` }}
            >
              {/* Icon */}
              <div className={`inline-flex p-3 rounded-xl border ${getColorClasses(feature.color)} mb-6 transition-transform group-hover:scale-110`}>
                <feature.icon className="h-6 w-6" />
              </div>

              {/* Content */}
              <h3 className="font-display text-xl font-semibold mb-3">
                {feature.title}
              </h3>
              <p className="text-muted-foreground leading-relaxed">
                {feature.description}
              </p>

              {/* Hover Gradient */}
              <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-primary/5 via-transparent to-secondary/5 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />
            </div>
          ))}
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 mt-16 p-6 lg:p-8 rounded-2xl bg-card border border-border/50 shadow-soft">
          {[
            { value: '<1s', label: 'Verification Time' },
            { value: '100%', label: 'Tamper Detection' },
            { value: '24/7', label: 'Availability' },
            { value: '0', label: 'Data Stored On-Chain' },
          ].map((stat) => (
            <div key={stat.label} className="text-center">
              <div className="font-display text-3xl lg:text-4xl font-bold gradient-text mb-2">
                {stat.value}
              </div>
              <div className="text-sm text-muted-foreground">
                {stat.label}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Features;
