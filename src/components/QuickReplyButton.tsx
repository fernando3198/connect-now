import { motion } from 'framer-motion';

interface QuickReplyButtonProps {
  text: string;
  onClick: () => void;
}

export function QuickReplyButton({ text, onClick }: QuickReplyButtonProps) {
  return (
    <motion.button
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.95 }}
      onClick={onClick}
      className="px-4 py-2 rounded-full border border-primary/50 text-primary text-sm font-medium hover:bg-primary/10 transition-colors"
    >
      {text}
    </motion.button>
  );
}
