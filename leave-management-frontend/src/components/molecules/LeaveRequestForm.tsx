import { Button } from '@/components/atoms/Button';
import { LeaveTypeSelector } from './LeaveTypeSelector';
import { DatePicker } from './DatePicker';
import { Textarea } from '@/components/atoms/Textarea';
import { Calendar, FileText, X } from 'lucide-react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { format, differenceInDays } from 'date-fns';
import type { LeaveType, CreateLeaveRequest } from '@/types';

const leaveRequestSchema = z.object({
  type: z.string().min(1, 'Leave type is required'),
  start_date: z.string().min(1, 'Start date is required'),
  end_date: z.string().min(1, 'End date is required'),
  reason: z.string().min(5, 'Reason must be at least 5 characters'),
}).refine((data) => {
  const start = new Date(data.start_date);
  const end = new Date(data.end_date);
  return end >= start;
}, {
  message: 'End date must be after or equal to start date',
  path: ['end_date'],
});

type LeaveRequestFormData = z.infer<typeof leaveRequestSchema>;

interface LeaveRequestFormProps {
  onSubmit: (data: CreateLeaveRequest) => Promise<void>;
  isLoading?: boolean;
  onCancel?: () => void;
}

export function LeaveRequestForm({ onSubmit, isLoading, onCancel }: LeaveRequestFormProps) {
  const {
    register,
    handleSubmit,
    control,
    watch,
    formState: { errors },
  } = useForm<LeaveRequestFormData>({
    resolver: zodResolver(leaveRequestSchema),
    defaultValues: {
      type: '' as LeaveType,
      start_date: '',
      end_date: '',
      reason: '',
    },
  });

  const start_date = watch('start_date');
  const end_date = watch('end_date');

  const calculateDays = () => {
    if (start_date && end_date) {
      const start = new Date(start_date);
      const end = new Date(end_date);
      return differenceInDays(end, start) + 1;
    }
    return 0;
  };

  const totalDays = calculateDays();

  const onFormSubmit = async (data: LeaveRequestFormData) => {
    await onSubmit({
      type: data.type as LeaveType,
      start_date: data.start_date,
      end_date: data.end_date,
      reason: data.reason,
    });
  };

  return (
    <form onSubmit={handleSubmit(onFormSubmit)} className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Controller
          name="type"
          control={control}
          render={({ field }) => (
            <LeaveTypeSelector
              value={field.value as LeaveType}
              onChange={field.onChange}
              error={errors.type?.message}
            />
          )}
        />

        <div className="flex items-center justify-center p-4 rounded-xl bg-gradient-to-r from-primary/5 to-purple-500/5 border border-primary/10">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-gradient-to-br from-primary to-purple-600">
              <Calendar className="h-5 w-5 text-primary-foreground" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gradient">{totalDays}</p>
              <p className="text-sm text-muted-foreground">{totalDays === 1 ? 'day' : 'days'} selected</p>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Controller
          name="start_date"
          control={control}
          render={({ field }) => (
            <DatePicker
              label="Start Date"
              value={field.value}
              onChange={field.onChange}
              min={format(new Date(), 'yyyy-MM-dd')}
              error={errors.start_date?.message}
            />
          )}
        />

        <Controller
          name="end_date"
          control={control}
          render={({ field }) => (
            <DatePicker
              label="End Date"
              value={field.value}
              onChange={field.onChange}
              min={start_date || format(new Date(), 'yyyy-MM-dd')}
              error={errors.end_date?.message}
            />
          )}
        />
      </div>

      <div className="space-y-2">
        <label className="text-sm font-medium text-foreground">Reason</label>
        <Textarea
          {...register('reason')}
          placeholder="Enter your reason for leave..."
          className={`min-h-[120px] ${errors.reason ? 'border-destructive' : ''}`}
        />
        {errors.reason && (
          <p className="text-sm text-destructive">{errors.reason.message}</p>
        )}
      </div>

      <div className="flex gap-4 justify-end pt-4 border-t border-border/50">
        {onCancel && (
          <Button type="button" variant="outline" onClick={onCancel} className="h-11">
            <X className="h-4 w-4 mr-2" />
            Cancel
          </Button>
        )}
        <Button type="submit" disabled={isLoading} className="gradient h-11 shadow-lg shadow-primary/20">
          {isLoading ? (
            <span className="flex items-center gap-2">
              <span className="animate-spin h-4 w-4 border-2 border-current border-t-transparent rounded-full" />
              Submitting...
            </span>
          ) : (
            <>
              <FileText className="h-4 w-4 mr-2" />
              Submit Request
            </>
          )}
        </Button>
      </div>
    </form>
  );
}
