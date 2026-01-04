import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Phone, ArrowRight, Shield, Lock } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { InputOTP, InputOTPGroup, InputOTPSlot } from '@/components/ui/input-otp';

type Step = 'phone' | 'verify' | 'age';

export default function AuthPage() {
  const [step, setStep] = useState<Step>('phone');
  const [phone, setPhone] = useState('');
  const [code, setCode] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  
  const { login, verifyCode, verifyAge } = useAuth();
  const navigate = useNavigate();

  const handlePhoneSubmit = async () => {
    if (phone.length < 10) {
      setError('Please enter a valid phone number');
      return;
    }
    
    setIsLoading(true);
    setError('');
    
    try {
      await login(phone);
      setStep('verify');
    } catch (e) {
      setError('Failed to send verification code');
    } finally {
      setIsLoading(false);
    }
  };

  const handleCodeSubmit = async () => {
    setIsLoading(true);
    setError('');
    
    try {
      const success = await verifyCode(code);
      if (success) {
        setStep('age');
      } else {
        setError('Invalid verification code');
      }
    } catch (e) {
      setError('Verification failed');
    } finally {
      setIsLoading(false);
    }
  };

  const handleAgeVerify = async () => {
    setIsLoading(true);
    
    try {
      const success = await verifyAge();
      if (success) {
        navigate('/setup');
      }
    } catch (e) {
      setError('Age verification failed');
    } finally {
      setIsLoading(false);
    }
  };

  const slideVariants = {
    enter: { x: 50, opacity: 0 },
    center: { x: 0, opacity: 1 },
    exit: { x: -50, opacity: 0 },
  };

  return (
    <div className="min-h-screen flex flex-col px-6 py-12 bg-background">
      {/* Logo */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center mb-12"
      >
        <h1 className="text-4xl font-bold tracking-tight">
          NOW <span className="text-primary">X</span>
        </h1>
        <p className="text-muted-foreground mt-2">Connect. Now.</p>
      </motion.div>

      <AnimatePresence mode="wait">
        {step === 'phone' && (
          <motion.div
            key="phone"
            variants={slideVariants}
            initial="enter"
            animate="center"
            exit="exit"
            className="flex-1 flex flex-col"
          >
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-12 h-12 rounded-full gradient-coral flex items-center justify-center">
                  <Phone className="w-6 h-6 text-primary-foreground" />
                </div>
                <div>
                  <h2 className="text-xl font-semibold">Your phone number</h2>
                  <p className="text-muted-foreground text-sm">We'll send you a verification code</p>
                </div>
              </div>

              <Input
                type="tel"
                placeholder="+1 (555) 000-0000"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="text-lg h-14 bg-secondary border-0"
              />
              
              {error && (
                <p className="text-destructive text-sm mt-2">{error}</p>
              )}
            </div>

            <Button
              onClick={handlePhoneSubmit}
              disabled={isLoading}
              className="w-full h-14 gradient-coral border-0 text-primary-foreground font-semibold text-lg"
            >
              {isLoading ? 'Sending...' : 'Continue'}
              <ArrowRight className="w-5 h-5 ml-2" />
            </Button>
          </motion.div>
        )}

        {step === 'verify' && (
          <motion.div
            key="verify"
            variants={slideVariants}
            initial="enter"
            animate="center"
            exit="exit"
            className="flex-1 flex flex-col"
          >
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-12 h-12 rounded-full gradient-coral flex items-center justify-center">
                  <Lock className="w-6 h-6 text-primary-foreground" />
                </div>
                <div>
                  <h2 className="text-xl font-semibold">Enter code</h2>
                  <p className="text-muted-foreground text-sm">Sent to {phone}</p>
                </div>
              </div>

              <div className="flex justify-center py-6">
                <InputOTP maxLength={6} value={code} onChange={setCode}>
                  <InputOTPGroup className="gap-2">
                    {[0, 1, 2, 3, 4, 5].map((i) => (
                      <InputOTPSlot
                        key={i}
                        index={i}
                        className="w-12 h-14 text-xl bg-secondary border-0 rounded-lg"
                      />
                    ))}
                  </InputOTPGroup>
                </InputOTP>
              </div>
              
              {error && (
                <p className="text-destructive text-sm text-center">{error}</p>
              )}

              <p className="text-center text-muted-foreground text-sm mt-4">
                Demo: Enter any 6 digits
              </p>
            </div>

            <Button
              onClick={handleCodeSubmit}
              disabled={isLoading || code.length < 6}
              className="w-full h-14 gradient-coral border-0 text-primary-foreground font-semibold text-lg"
            >
              {isLoading ? 'Verifying...' : 'Verify'}
            </Button>
          </motion.div>
        )}

        {step === 'age' && (
          <motion.div
            key="age"
            variants={slideVariants}
            initial="enter"
            animate="center"
            exit="exit"
            className="flex-1 flex flex-col"
          >
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-12 h-12 rounded-full gradient-coral flex items-center justify-center">
                  <Shield className="w-6 h-6 text-primary-foreground" />
                </div>
                <div>
                  <h2 className="text-xl font-semibold">Age verification</h2>
                  <p className="text-muted-foreground text-sm">Adults only (18+)</p>
                </div>
              </div>

              <div className="bg-secondary rounded-xl p-6 space-y-4">
                <p className="text-foreground">
                  By continuing, you confirm that you are at least 18 years old and agree to our:
                </p>
                <ul className="space-y-2 text-muted-foreground text-sm">
                  <li>• Terms of Service</li>
                  <li>• Privacy Policy</li>
                  <li>• Community Guidelines</li>
                </ul>
                <div className="pt-4 border-t border-border">
                  <p className="text-xs text-muted-foreground">
                    NOW X is a platform for adults. No money exchange, no services, no illegal activity.
                  </p>
                </div>
              </div>
            </div>

            <Button
              onClick={handleAgeVerify}
              disabled={isLoading}
              className="w-full h-14 gradient-coral border-0 text-primary-foreground font-semibold text-lg"
            >
              {isLoading ? 'Verifying...' : 'I am 18+ years old'}
            </Button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
