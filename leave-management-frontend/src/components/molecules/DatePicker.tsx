import { Input } from '@/components/atoms/Input';
import { Label } from '@/components/atoms/Label';

interface DatePickerProps {
  label: string;
  value: string | undefined;
  onChange: (value: string) => void;
  min?: string;
  error?: string;
}

export function DatePicker({ label, value, onChange, min, error }: DatePickerProps) {
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const dateValue = e.target.value;
    onChange(dateValue);
  };

  return (
    <div className="space-y-2">
      <Label>{label}</Label>
      <Input
        type="date"
        value={value}
        onChange={handleChange}
        min={min}
        className={error ? 'border-red-500' : ''}
      />
      {error && <p className="text-sm text-red-500">{error}</p>}
    </div>
  );
}
