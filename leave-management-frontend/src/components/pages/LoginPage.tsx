import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useAuth } from '@/context/AuthContext';
import { Button } from '@/components/atoms/Button';
import { Input } from '@/components/atoms/Input';
import { Label } from '@/components/atoms/Label';
import { LogIn, AlertCircle, Calendar, Users, Shield, Eye, EyeOff } from 'lucide-react';

const loginSchema = z.object({
  email: z.string().min(1, 'Email is required').email('Please enter a valid email address'),
  password: z.string().min(1, 'Password is required').min(6, 'Password must be at least 6 characters'),
});

type LoginFormData = z.infer<typeof loginSchema>;

export function LoginPage() {
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (data: LoginFormData) => {
    setError('');
    setIsLoading(true);

    try {
      await login(data);
      navigate('/dashboard');
    } catch (err: unknown) {
      const error = err as { response?: { data?: { error?: { message?: string }, message?: string } }, message?: string };
      const serverMessage = error.response?.data?.error?.message || error.response?.data?.message;
      
      let errorMessage = 'Login failed. Please try again.';
      if (serverMessage) {
        const msg = serverMessage.toLowerCase();
        if (msg.includes('invalid') || msg.includes('incorrect') || msg.includes('wrong')) {
          errorMessage = 'Invalid email or password. Please check your credentials.';
        } else if (msg.includes('not found') || msg.includes('not exist')) {
          errorMessage = 'Account not found. Please check your email address.';
        } else if (msg.includes('disabled') || msg.includes('inactive') || msg.includes('locked')) {
          errorMessage = 'Your account has been disabled. Please contact administrator.';
        } else if (msg.includes('unauthorized')) {
          errorMessage = 'Unauthorized access. Please login with valid credentials.';
        } else {
          errorMessage = serverMessage;
        }
      }
      setError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex relative overflow-hidden bg-gradient-to-br from-slate-50 via-white to-purple-50 dark:from-slate-950 dark:via-slate-900 dark:to-purple-950">
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-1/4 -right-1/4 w-1/2 h-1/2 rounded-full bg-gradient-to-br from-purple-500/20 via-pink-500/10 to-blue-500/20 blur-3xl animate-float" />
        <div className="absolute -bottom-1/4 -left-1/4 w-1/2 h-1/2 rounded-full bg-gradient-to-tr from-blue-500/20 via-cyan-500/10 to-purple-500/20 blur-3xl animate-float-delayed" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-3/5 h-3/5 rounded-full bg-gradient-to-r from-purple-500/5 to-pink-500/5 blur-3xl animate-pulse-slow" />
        
        <div className="absolute top-20 left-20 w-2 h-2 rounded-full bg-purple-400/30 animate-pulse" />
        <div className="absolute top-40 right-32 w-3 h-3 rounded-full bg-blue-400/30 animate-pulse" />
        <div className="absolute bottom-32 left-40 w-2 h-2 rounded-full bg-pink-400/30 animate-pulse" />
        <div className="absolute bottom-20 right-20 w-4 h-4 rounded-full bg-purple-400/20 animate-pulse" />
      </div>

      <div className="flex-1 flex items-center justify-center p-4 relative z-10">
        <div className="w-full max-w-md">
          <div className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl rounded-3xl p-8 shadow-2xl shadow-purple-500/10 border border-white/50 dark:border-slate-800/50 animate-fade-in">
            <div className="text-center mb-8">
              <div className="inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-purple-600 to-pink-600 shadow-xl shadow-purple-500/30 mb-6">
                <Calendar className="h-8 w-8 text-white" />
              </div>
              <h1 className="text-3xl font-bold text-gradient mb-2">LeaveFlow</h1>
              <p className="text-slate-600 dark:text-slate-400">Sign in to your account</p>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
              {error && (
                <div className="flex items-center gap-3 p-4 rounded-xl bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900/50 text-red-600 dark:text-red-400 animate-fade-in">
                  <AlertCircle className="h-5 w-5 flex-shrink-0" />
                  <span className="text-sm">{error}</span>
                </div>
              )}

              <div className="space-y-2">
                <Label htmlFor="email" className="text-sm font-medium text-slate-700 dark:text-slate-300">Email Address</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="name@company.com"
                  {...register('email')}
                  className={`h-12 bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 ${errors.email ? 'border-red-500 focus:border-red-500 focus:ring-red-500/20' : 'focus:border-purple-500 focus:ring-purple-500/20'}`}
                />
                {errors.email && (
                  <p className="text-sm text-red-500">{errors.email.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="password" className="text-sm font-medium text-slate-700 dark:text-slate-300">Password</Label>
                <div className="relative">
                  <Input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    placeholder="Enter your password"
                    {...register('password')}
                    className={`h-12 pr-12 bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 ${errors.password ? 'border-red-500 focus:border-red-500 focus:ring-red-500/20' : 'focus:border-purple-500 focus:ring-purple-500/20'}`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 transition-colors"
                  >
                    {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                  </button>
                </div>
                {errors.password && (
                  <p className="text-sm text-red-500">{errors.password.message}</p>
                )}
              </div>

              <Button type="submit" className="w-full h-12 text-base font-semibold bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 shadow-lg shadow-purple-500/25 transition-all duration-200 hover:shadow-purple-500/40" disabled={isLoading}>
                {isLoading ? (
                  <>
                    <span className="animate-spin h-5 w-5 border-2 border-white border-t-transparent rounded-full mr-2" />
                    Signing in...
                  </>
                ) : (
                  <>
                    <LogIn className="h-5 w-5 mr-2" />
                    Sign In
                  </>
                )}
              </Button>
            </form>

            <div className="relative my-8">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-slate-200 dark:border-slate-700" />
              </div>
              <div className="relative flex justify-center">
                <span className="bg-white dark:bg-slate-900 px-4 text-sm text-slate-500 dark:text-slate-400">
                  Demo Credentials
                </span>
              </div>
            </div>

            <p className="text-sm text-slate-600 dark:text-slate-300 whitespace-nowrap">Admin: admin@company.com | Password: Password@123</p>
          </div>

          <p className="text-center mt-6 text-sm text-slate-500 dark:text-slate-400">
            Leave Management System - Streamline your workflow
          </p>
        </div>
      </div>

      <div className="hidden lg:flex flex-1 items-center justify-center p-12 relative z-10">
        <div className="max-w-lg space-y-8 animate-slide-in">
          <div className="space-y-4">
            <h1 className="text-5xl font-bold leading-tight">
              <span className="bg-gradient-to-r from-purple-600 via-pink-600 to-purple-600 bg-clip-text text-transparent">
                Leave Management
              </span>
              <br />
              <span className="text-slate-800 dark:text-slate-200">Made Simple</span>
            </h1>
            <p className="text-lg text-slate-600 dark:text-slate-400">
              Streamline your organization's leave requests, approvals, and tracking with our modern, intuitive platform.
            </p>
          </div>

          <div className="space-y-4">
            {[
              { icon: Calendar, title: 'Easy Scheduling', desc: 'Request time off in seconds', color: 'from-purple-500 to-pink-500' },
              { icon: Users, title: 'Team Collaboration', desc: 'Managers approve seamlessly', color: 'from-blue-500 to-cyan-500' },
              { icon: Shield, title: 'Secure & Reliable', desc: 'Enterprise-grade security', color: 'from-emerald-500 to-teal-500' },
            ].map((feature, i) => (
              <div 
                key={i} 
                className="flex items-start gap-4 p-5 rounded-2xl bg-white/60 dark:bg-slate-800/60 backdrop-blur-sm border border-white/50 dark:border-slate-700/50 hover:bg-white/80 dark:hover:bg-slate-800/80 hover:shadow-xl hover:shadow-purple-500/10 transition-all duration-300 hover:-translate-y-1"
              >
                <div className={`p-3 rounded-xl bg-gradient-to-br ${feature.color} text-white shadow-lg`}>
                  <feature.icon className="h-6 w-6" />
                </div>
                <div>
                  <h3 className="font-semibold text-slate-800 dark:text-slate-200">{feature.title}</h3>
                  <p className="text-sm text-slate-600 dark:text-slate-400">{feature.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
