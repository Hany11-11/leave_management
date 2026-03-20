import { Card, CardContent } from '@/components/atoms/Card';
import { cn } from '@/lib/utils';

interface LeaveBalanceCardProps {
  remainingDays: number;
  totalDays: number;
  className?: string;
  leaveBalance?: {
    annual: { remaining: number; used: number; total: number };
    sick: { remaining: number; used: number; total: number };
    casual: { remaining: number; used: number; total: number };
  };
}

export function LeaveBalanceCard({ remainingDays, totalDays, className, leaveBalance }: LeaveBalanceCardProps) {
  const usedDays = totalDays - remainingDays;
  const percentage = totalDays > 0 ? (remainingDays / totalDays) * 100 : 0;
  
  const circumference = 2 * Math.PI * 70;
  const strokeDashoffset = circumference - (percentage / 100) * circumference;

  return (
    <Card className={cn('relative overflow-hidden card-hover', className)}>
      <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-purple-500/5 to-pink-500/5" />
      <CardContent className="p-6 relative">
        <h3 className="text-lg font-semibold mb-6 text-foreground">Leave Balance</h3>
        
        <div className="flex justify-center mb-6">
          <div className="relative w-44 h-44">
            <svg className="w-full h-full transform -rotate-90" viewBox="0 0 160 160">
              <circle
                cx="80"
                cy="80"
                r="70"
                fill="none"
                stroke="currentColor"
                strokeWidth="12"
                className="text-muted"
              />
              <circle
                cx="80"
                cy="80"
                r="70"
                fill="none"
                stroke="url(#gradient)"
                strokeWidth="12"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                className="transition-all duration-1000 ease-out"
              />
              <defs>
                <linearGradient id="gradient" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#667eea" />
                  <stop offset="100%" stopColor="#764ba2" />
                </linearGradient>
              </defs>
            </svg>
            
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-5xl font-bold text-gradient">{remainingDays}</span>
              <span className="text-sm text-muted-foreground mt-1">days left</span>
            </div>
          </div>
        </div>

        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="h-3 w-3 rounded-full bg-gradient-to-r from-primary to-purple-600" />
              <span className="text-sm text-muted-foreground">Remaining</span>
            </div>
            <span className="text-sm font-semibold text-foreground">{remainingDays} days</span>
          </div>
          
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="h-3 w-3 rounded-full bg-muted" />
              <span className="text-sm text-muted-foreground">Used</span>
            </div>
            <span className="text-sm font-semibold text-foreground">{usedDays} days</span>
          </div>
          
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="h-3 w-3 rounded-full bg-muted-foreground/30" />
              <span className="text-sm text-muted-foreground">Total</span>
            </div>
            <span className="text-sm font-semibold text-foreground">{totalDays} days</span>
          </div>

          {leaveBalance && (
            <>
              <div className="border-t border-border pt-3 mt-3">
                <p className="text-xs font-medium text-muted-foreground mb-2 uppercase tracking-wide">Breakdown</p>
              </div>
              
              {leaveBalance.annual && (
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="h-2 w-2 rounded-full bg-green-500" />
                    <span className="text-xs text-muted-foreground">Annual</span>
                  </div>
                  <span className="text-xs font-medium text-foreground">
                    {leaveBalance.annual.remaining}/{leaveBalance.annual.total}
                  </span>
                </div>
              )}
              
              {leaveBalance.sick && (
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="h-2 w-2 rounded-full bg-red-500" />
                    <span className="text-xs text-muted-foreground">Sick</span>
                  </div>
                  <span className="text-xs font-medium text-foreground">
                    {leaveBalance.sick.remaining}/{leaveBalance.sick.total}
                  </span>
                </div>
              )}
              
              {leaveBalance.casual && (
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="h-2 w-2 rounded-full bg-blue-500" />
                    <span className="text-xs text-muted-foreground">Casual</span>
                  </div>
                  <span className="text-xs font-medium text-foreground">
                    {leaveBalance.casual.remaining}/{leaveBalance.casual.total}
                  </span>
                </div>
              )}
            </>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
