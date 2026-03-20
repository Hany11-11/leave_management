import { cn } from '@/lib/utils';

function Spinner({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        'animate-spin rounded-full h-8 w-8 border-4 border-primary border-t-transparent',
        className
      )}
    />
  );
}

export { Spinner };
