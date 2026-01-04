import { useState } from 'react';
import { ReportReason, REPORT_REASON_LABELS } from '@/types';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { toast } from 'sonner';

interface ReportDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  userId: string;
  onReported?: () => void;
}

const REPORT_REASONS: ReportReason[] = [
  'fake_profile',
  'harassment',
  'underage_suspicion',
];

export function ReportDialog({ open, onOpenChange, userId, onReported }: ReportDialogProps) {
  const [selectedReason, setSelectedReason] = useState<ReportReason | null>(null);

  const handleSubmit = () => {
    if (selectedReason) {
      // In production, this would send to backend
      console.log('Report submitted:', { userId, reason: selectedReason });
      toast.success('Report submitted. Thank you for helping keep our community safe.');
      setSelectedReason(null);
      onOpenChange(false);
      onReported?.();
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Report User</DialogTitle>
          <DialogDescription>
            Please select a reason for reporting this user. We take all reports seriously.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-2 mt-4">
          {REPORT_REASONS.map(reason => (
            <button
              key={reason}
              onClick={() => setSelectedReason(reason)}
              className={`w-full p-3 rounded-lg text-left transition-colors ${
                selectedReason === reason
                  ? 'bg-primary text-primary-foreground'
                  : 'bg-secondary hover:bg-secondary/80'
              }`}
            >
              {REPORT_REASON_LABELS[reason]}
            </button>
          ))}
        </div>
        <Button
          onClick={handleSubmit}
          disabled={!selectedReason}
          className="w-full mt-4 gradient-coral border-0"
        >
          Submit Report
        </Button>
      </DialogContent>
    </Dialog>
  );
}
