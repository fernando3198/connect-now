import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, ArrowLeft, Check } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { Gender, Interest } from '@/types';
import { Button } from '@/components/ui/button';
import { PhotoUploader } from '@/components/PhotoUploader';

type Step = 'photos' | 'gender' | 'interests';

const genderOptions: { value: Gender; label: string; emoji: string }[] = [
  { value: 'male', label: 'Male', emoji: '♂️' },
  { value: 'female', label: 'Female', emoji: '♀️' },
  { value: 'non-binary', label: 'Non-binary', emoji: '⚧️' },
];

const interestOptions: { value: Interest; label: string }[] = [
  { value: 'men', label: 'Men' },
  { value: 'women', label: 'Women' },
  { value: 'both', label: 'Everyone' },
];

export default function ProfileSetup() {
  const [step, setStep] = useState<Step>('photos');
  const [photos, setPhotos] = useState<string[]>([]);
  const [gender, setGender] = useState<Gender | null>(null);
  const [interestedIn, setInterestedIn] = useState<Interest | null>(null);
  
  const { updateProfile } = useAuth();
  const navigate = useNavigate();

  const handleComplete = () => {
    if (photos.length >= 2 && gender && interestedIn) {
      updateProfile({
        photos,
        gender,
        interestedIn,
        distance: Math.floor(Math.random() * 10) + 1,
        activityStatus: 'now',
        lastActive: new Date(),
      });
      navigate('/explore');
    }
  };

  const canProceed = () => {
    switch (step) {
      case 'photos':
        return photos.length >= 2;
      case 'gender':
        return gender !== null;
      case 'interests':
        return interestedIn !== null;
      default:
        return false;
    }
  };

  const nextStep = () => {
    if (step === 'photos') setStep('gender');
    else if (step === 'gender') setStep('interests');
    else handleComplete();
  };

  const prevStep = () => {
    if (step === 'gender') setStep('photos');
    else if (step === 'interests') setStep('gender');
  };

  const slideVariants = {
    enter: { x: 50, opacity: 0 },
    center: { x: 0, opacity: 1 },
    exit: { x: -50, opacity: 0 },
  };

  return (
    <div className="min-h-screen flex flex-col px-6 py-8 bg-background">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        {step !== 'photos' ? (
          <button onClick={prevStep} className="p-2 -ml-2">
            <ArrowLeft className="w-6 h-6" />
          </button>
        ) : (
          <div className="w-10" />
        )}
        
        <div className="flex gap-2">
          {['photos', 'gender', 'interests'].map((s, i) => (
            <div
              key={s}
              className={`h-1 w-12 rounded-full transition-colors ${
                i <= ['photos', 'gender', 'interests'].indexOf(step)
                  ? 'gradient-coral'
                  : 'bg-muted'
              }`}
            />
          ))}
        </div>
        
        <div className="w-10" />
      </div>

      <AnimatePresence mode="wait">
        {step === 'photos' && (
          <motion.div
            key="photos"
            variants={slideVariants}
            initial="enter"
            animate="center"
            exit="exit"
            className="flex-1 flex flex-col"
          >
            <h1 className="text-2xl font-bold mb-2">Add your photos</h1>
            <p className="text-muted-foreground mb-6">
              Add 2-4 photos. Your first photo will be your main profile picture.
            </p>
            
            <div className="flex-1">
              <PhotoUploader
                photos={photos}
                onChange={setPhotos}
                maxPhotos={4}
              />
            </div>

            <p className="text-xs text-muted-foreground text-center my-4">
              Tip: Photos should clearly show you
            </p>
          </motion.div>
        )}

        {step === 'gender' && (
          <motion.div
            key="gender"
            variants={slideVariants}
            initial="enter"
            animate="center"
            exit="exit"
            className="flex-1 flex flex-col"
          >
            <h1 className="text-2xl font-bold mb-2">I am</h1>
            <p className="text-muted-foreground mb-8">
              Select your gender identity
            </p>
            
            <div className="space-y-3">
              {genderOptions.map((option) => (
                <motion.button
                  key={option.value}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => setGender(option.value)}
                  className={`w-full p-4 rounded-xl flex items-center justify-between transition-all ${
                    gender === option.value
                      ? 'gradient-coral text-primary-foreground'
                      : 'bg-secondary hover:bg-secondary/80'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span className="text-2xl">{option.emoji}</span>
                    <span className="font-medium text-lg">{option.label}</span>
                  </div>
                  {gender === option.value && (
                    <Check className="w-5 h-5" />
                  )}
                </motion.button>
              ))}
            </div>
          </motion.div>
        )}

        {step === 'interests' && (
          <motion.div
            key="interests"
            variants={slideVariants}
            initial="enter"
            animate="center"
            exit="exit"
            className="flex-1 flex flex-col"
          >
            <h1 className="text-2xl font-bold mb-2">Interested in</h1>
            <p className="text-muted-foreground mb-8">
              Who would you like to connect with?
            </p>
            
            <div className="space-y-3">
              {interestOptions.map((option) => (
                <motion.button
                  key={option.value}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => setInterestedIn(option.value)}
                  className={`w-full p-4 rounded-xl flex items-center justify-between transition-all ${
                    interestedIn === option.value
                      ? 'gradient-coral text-primary-foreground'
                      : 'bg-secondary hover:bg-secondary/80'
                  }`}
                >
                  <span className="font-medium text-lg">{option.label}</span>
                  {interestedIn === option.value && (
                    <Check className="w-5 h-5" />
                  )}
                </motion.button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <Button
        onClick={nextStep}
        disabled={!canProceed()}
        className="w-full h-14 gradient-coral border-0 text-primary-foreground font-semibold text-lg mt-6"
      >
        {step === 'interests' ? 'Complete' : 'Continue'}
        <ArrowRight className="w-5 h-5 ml-2" />
      </Button>
    </div>
  );
}
