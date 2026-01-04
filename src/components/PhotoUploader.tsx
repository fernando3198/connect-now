import { useState } from 'react';
import { motion } from 'framer-motion';
import { Plus, X, Camera } from 'lucide-react';

interface PhotoUploaderProps {
  photos: string[];
  onChange: (photos: string[]) => void;
  maxPhotos?: number;
}

// Sample photos for demo purposes
const DEMO_PHOTOS = [
  'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&h=600&fit=crop',
  'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=400&h=600&fit=crop',
  'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=400&h=600&fit=crop',
  'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&h=600&fit=crop',
];

export function PhotoUploader({ photos, onChange, maxPhotos = 4 }: PhotoUploaderProps) {
  const [demoIndex, setDemoIndex] = useState(0);

  const addPhoto = () => {
    if (photos.length < maxPhotos && demoIndex < DEMO_PHOTOS.length) {
      onChange([...photos, DEMO_PHOTOS[demoIndex]]);
      setDemoIndex(prev => prev + 1);
    }
  };

  const removePhoto = (index: number) => {
    onChange(photos.filter((_, i) => i !== index));
  };

  return (
    <div className="grid grid-cols-2 gap-3">
      {Array.from({ length: maxPhotos }).map((_, index) => {
        const photo = photos[index];
        
        return (
          <motion.div
            key={index}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: index * 0.1 }}
            className="aspect-[3/4] relative"
          >
            {photo ? (
              <div className="relative w-full h-full rounded-xl overflow-hidden">
                <img
                  src={photo}
                  alt=""
                  className="w-full h-full object-cover"
                />
                <button
                  onClick={() => removePhoto(index)}
                  className="absolute top-2 right-2 w-7 h-7 rounded-full bg-background/80 backdrop-blur flex items-center justify-center"
                >
                  <X className="w-4 h-4" />
                </button>
                {index === 0 && (
                  <div className="absolute bottom-2 left-2 px-2 py-1 rounded-md bg-primary text-primary-foreground text-xs font-medium">
                    Main
                  </div>
                )}
              </div>
            ) : (
              <button
                onClick={addPhoto}
                disabled={index !== photos.length}
                className={`w-full h-full rounded-xl border-2 border-dashed flex flex-col items-center justify-center gap-2 transition-colors ${
                  index === photos.length
                    ? 'border-primary/50 text-primary hover:bg-primary/5'
                    : 'border-border text-muted-foreground opacity-50'
                }`}
              >
                {index === photos.length ? (
                  <>
                    <Camera className="w-8 h-8" />
                    <span className="text-xs">Add photo</span>
                  </>
                ) : (
                  <Plus className="w-6 h-6" />
                )}
              </button>
            )}
          </motion.div>
        );
      })}
    </div>
  );
}
