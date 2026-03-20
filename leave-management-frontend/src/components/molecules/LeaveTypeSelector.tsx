import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/atoms/Select';
import { Label } from '@/components/atoms/Label';
import { leaveTypeLabels, type LeaveType } from '@/types';

interface LeaveTypeSelectorProps {
  value: LeaveType | undefined;
  onChange: (value: LeaveType) => void;
  label?: string;
  error?: string;
}

export function LeaveTypeSelector({ value, onChange, label = 'Leave Type', error }: LeaveTypeSelectorProps) {
  return (
    <div className="space-y-2">
      <Label>{label}</Label>
      <Select value={value} onValueChange={onChange}>
        <SelectTrigger className={error ? 'border-red-500' : ''}>
          <SelectValue placeholder="Select leave type" />
        </SelectTrigger>
        <SelectContent>
          {Object.entries(leaveTypeLabels).map(([key, label]) => (
            <SelectItem key={key} value={key}>
              {label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      {error && <p className="text-sm text-red-500">{error}</p>}
    </div>
  );
}
