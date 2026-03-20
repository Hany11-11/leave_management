import { Card, CardContent } from '@/components/atoms/Card';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';
import { cn } from '@/lib/utils';

interface StatsCardProps {
  title: string;
  value: string | number;
  change?: number;
  changeLabel?: string;
  icon: React.ReactNode;
  className?: string;
  gradient?: 'primary' | 'success' | 'warning' | 'info';
}

export function StatsCard({ title, value, change, changeLabel, icon, className, gradient = 'primary' }: StatsCardProps) {
  const isPositive = change && change > 0;
  const isNegative = change && change < 0;

  const gradientClasses = {
    primary: 'from-primary/10 to-purple-500/10',
    success: 'from-emerald-500/10 to-teal-500/10',
    warning: 'from-amber-500/10 to-orange-500/10',
    info: 'from-blue-500/10 to-cyan-500/10',
  };

  return (
    <Card className={cn('relative overflow-hidden card-hover', className)}>
      <div className={cn(
        'absolute inset-0 bg-gradient-to-br opacity-50',
        gradientClasses[gradient]
      )} />
      <CardContent className="p-6 relative">
        <div className="flex items-center justify-between">
          <div className="flex-1">
            <p className="text-sm font-medium text-muted-foreground">{title}</p>
            <p className="text-4xl font-bold mt-2 text-foreground">{value}</p>
            {change !== undefined && (
              <div className="flex items-center gap-1.5 mt-3">
                {isPositive && (
                  <span className="flex items-center gap-1 text-sm font-medium text-emerald-600">
                    <TrendingUp className="h-4 w-4" />
                    +{Math.abs(change)}%
                  </span>
                )}
                {isNegative && (
                  <span className="flex items-center gap-1 text-sm font-medium text-red-600">
                    <TrendingDown className="h-4 w-4" />
                    -{Math.abs(change)}%
                  </span>
                )}
                {!isPositive && !isNegative && (
                  <span className="flex items-center gap-1 text-sm font-medium text-muted-foreground">
                    <Minus className="h-4 w-4" />
                    0%
                  </span>
                )}
                {changeLabel && (
                  <span className="text-sm text-muted-foreground ml-1">{changeLabel}</span>
                )}
              </div>
            )}
          </div>
          <div className={cn(
            'p-4 rounded-2xl text-white shadow-lg',
            gradient === 'primary' && 'bg-gradient-to-br from-primary to-purple-600',
            gradient === 'success' && 'bg-gradient-to-br from-emerald-500 to-teal-500',
            gradient === 'warning' && 'bg-gradient-to-br from-amber-500 to-orange-500',
            gradient === 'info' && 'bg-gradient-to-br from-blue-500 to-cyan-500'
          )}>
            {icon}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
