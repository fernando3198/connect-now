import { motion } from 'framer-motion';
import { Check, Sparkles, MessageCircle, Bell, Eye, Crown, Zap } from 'lucide-react';
import { BottomNav } from '@/components/BottomNav';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';

const features = [
  {
    icon: MessageCircle,
    title: 'Unlimited chat requests',
    description: 'Send as many chat requests as you want (free users get 3/day)',
  },
  {
    icon: Bell,
    title: 'Online notifications',
    description: 'Get notified when anyone comes online',
  },
  {
    icon: Eye,
    title: 'See who viewed you',
    description: 'Know who checked your profile',
  },
  {
    icon: Crown,
    title: 'Priority in Explore',
    description: 'Be shown first to others nearby',
  },
];

export default function PremiumPage() {
  const handleSubscribe = (plan: string) => {
    toast.info(`Payment integration coming soon! You selected the ${plan} plan.`);
  };

  const handleBoost = () => {
    toast.info('Payment integration coming soon! Boost costs $3.99 for 30 minutes.');
  };

  return (
    <div className="min-h-screen bg-background pb-24">
      {/* Header with gradient */}
      <div className="relative overflow-hidden">
        <div className="absolute inset-0 gradient-coral opacity-20" />
        <div className="relative px-6 pt-12 pb-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center"
          >
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full gradient-coral mb-4">
              <Sparkles className="w-8 h-8 text-primary-foreground" />
            </div>
            <h1 className="text-3xl font-bold mb-2">NOW X Premium</h1>
            <p className="text-muted-foreground">
              Unlock the full experience
            </p>
          </motion.div>
        </div>
      </div>

      <div className="px-6 py-8 space-y-8">
        {/* Features */}
        <div className="space-y-4">
          {features.map((feature, index) => (
            <motion.div
              key={feature.title}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.1 }}
              className="flex items-start gap-4 p-4 bg-secondary rounded-xl"
            >
              <div className="w-10 h-10 rounded-full gradient-coral flex items-center justify-center flex-shrink-0">
                <feature.icon className="w-5 h-5 text-primary-foreground" />
              </div>
              <div>
                <h3 className="font-semibold mb-1">{feature.title}</h3>
                <p className="text-sm text-muted-foreground">{feature.description}</p>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Pricing */}
        <div className="space-y-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="relative overflow-hidden rounded-2xl border-2 border-primary p-6"
          >
            <div className="absolute top-0 right-0 bg-primary text-primary-foreground text-xs font-bold px-3 py-1 rounded-bl-lg">
              BEST VALUE
            </div>
            <div className="mb-2">
              <span className="text-4xl font-bold">$29.99</span>
              <span className="text-muted-foreground">/3 months</span>
            </div>
            <p className="text-sm text-muted-foreground mb-4">
              Just $10/month — Save 17%
            </p>
            <ul className="space-y-2 mb-6">
              {features.map(f => (
                <li key={f.title} className="flex items-center gap-2 text-sm">
                  <Check className="w-4 h-4 text-primary" />
                  {f.title}
                </li>
              ))}
            </ul>
            <Button
              onClick={() => handleSubscribe('3 months')}
              className="w-full h-12 gradient-coral border-0 text-primary-foreground font-semibold"
            >
              Subscribe Now
            </Button>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="rounded-2xl border border-border p-6"
          >
            <div className="mb-4">
              <span className="text-2xl font-bold">$11.99</span>
              <span className="text-muted-foreground">/month</span>
            </div>
            <Button
              onClick={() => handleSubscribe('monthly')}
              variant="outline"
              className="w-full h-12 border-primary/30 text-primary hover:bg-primary/10"
            >
              Select Plan
            </Button>
          </motion.div>
        </div>

        {/* Boost Section */}
        <div className="pt-4">
          <h2 className="text-lg font-semibold mb-4">One-Time Boosts</h2>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
            className="rounded-2xl border border-border p-6"
          >
            <div className="flex items-center gap-4 mb-4">
              <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                <Zap className="w-6 h-6 text-primary" />
              </div>
              <div>
                <h3 className="font-semibold">Profile Boost</h3>
                <p className="text-sm text-muted-foreground">
                  Appear at the top of Explore for 30 minutes
                </p>
              </div>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-2xl font-bold">$3.99</span>
              <Button
                onClick={handleBoost}
                variant="outline"
                className="border-primary/30 text-primary hover:bg-primary/10"
              >
                Boost Now
              </Button>
            </div>
          </motion.div>
        </div>

        <p className="text-xs text-center text-muted-foreground px-4">
          Cancel anytime. Payment will be processed once integration is complete.
        </p>
      </div>

      <BottomNav />
    </div>
  );
}
