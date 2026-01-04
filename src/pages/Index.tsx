import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Shield, MessageCircle, MapPin } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { useEffect } from 'react';

const features = [
  {
    icon: MapPin,
    title: 'Nearby',
    description: 'Find people close to you',
  },
  {
    icon: MessageCircle,
    title: 'Consent-first',
    description: 'Chat only when both agree',
  },
  {
    icon: Shield,
    title: 'Privacy',
    description: 'Discreet and secure',
  },
];

export default function Index() {
  const { isAuthenticated, isLoading } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!isLoading && isAuthenticated) {
      navigate('/explore');
    }
  }, [isAuthenticated, isLoading, navigate]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-background overflow-hidden">
      {/* Hero Section */}
      <div className="flex-1 flex flex-col justify-center px-8 py-12 relative">
        {/* Background glow */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-96 h-96 rounded-full gradient-coral opacity-10 blur-3xl" />
        
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="relative z-10"
        >
          {/* Logo */}
          <h1 className="text-6xl font-bold tracking-tight mb-4">
            NOW <span className="text-primary">X</span>
          </h1>
          
          <p className="text-xl text-muted-foreground mb-12">
            Connect with people nearby.<br />
            Right now.
          </p>

          {/* Features */}
          <div className="space-y-4 mb-12">
            {features.map((feature, index) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.2 + index * 0.1 }}
                className="flex items-center gap-4"
              >
                <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                  <feature.icon className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <p className="font-medium">{feature.title}</p>
                  <p className="text-sm text-muted-foreground">{feature.description}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>

      {/* CTA Section */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
        className="px-8 pb-12 safe-bottom"
      >
        <Button
          onClick={() => navigate('/auth')}
          className="w-full h-14 gradient-coral border-0 text-primary-foreground font-semibold text-lg shadow-glow"
        >
          Get started
          <ArrowRight className="w-5 h-5 ml-2" />
        </Button>
        
        <p className="text-center text-xs text-muted-foreground mt-4">
          Adults only (18+). By continuing, you agree to our Terms.
        </p>
      </motion.div>
    </div>
  );
}
