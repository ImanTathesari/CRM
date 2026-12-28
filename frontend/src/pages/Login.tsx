import { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { User, Lock, Layers, ShieldCheck, ArrowLeft } from 'lucide-react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import * as z from 'zod';

const loginSchema = z.object({
  usernameOrEmail: z.string().min(1, 'نام کاربری یا ایمیل الزامی است.'),
  password: z.string().min(6, 'رمز عبور باید حداقل ۶ کاراکتر باشد.'),
});

type LoginFormValues = z.infer<typeof loginSchema>;

export function Login() {
  const [isLoading, setIsLoading] = useState(false);
  const { login } = useAuth();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (data: LoginFormValues) => {
    setIsLoading(true);
    try {
      await login(data.usernameOrEmail, data.password);
    } catch {
      // Error toast already shown by useAuth
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div
      dir="rtl"
      className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-[#F8FAFC] px-4 py-12 text-slate-900 antialiased"
    >
      {/* Subtle architectural background pattern */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(#e2e8f0_1px,transparent_1px)] [background-size:24px_24px] opacity-60"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 left-1/2 h-96 w-[640px] -translate-x-1/2 rounded-full bg-indigo-500/[0.06] blur-3xl"
      />

      <div className="relative z-10 w-full max-w-[420px] space-y-6">
        {/* Brand Header */}
        <div className="flex flex-col items-center text-center space-y-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-[0_4px_12px_rgba(79,70,229,0.28)]">
            <Layers className="h-5 w-5" />
          </div>
          <div className="space-y-1">
            <h1 className="text-xl font-semibold tracking-tight text-slate-900">
              سامانه مدیریت ارتباط با مشتریان
            </h1>
            <p className="text-[13px] text-slate-500">
              برای دسترسی به میز کار فروش، وارد حساب کاربری خود شوید
            </p>
          </div>
        </div>

        <Card className="border-slate-200/90 shadow-[0_4px_24px_rgba(15,23,42,0.05)]">
          <CardHeader className="pb-4">
            <CardTitle className="text-base font-semibold">ورود به حساب کاربری</CardTitle>
            <CardDescription>
              اطلاعات احراز هویت سازمانی خود را وارد کنید.
            </CardDescription>
          </CardHeader>

          <CardContent>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="usernameOrEmail">نام کاربری یا ایمیل</Label>
                <div className="relative">
                  <User className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <Input
                    id="usernameOrEmail"
                    dir="ltr"
                    placeholder="admin"
                    className="h-10 pr-9 text-left"
                    {...register('usernameOrEmail')}
                  />
                </div>
                {errors.usernameOrEmail && (
                  <p className="text-xs font-medium text-rose-600">
                    {errors.usernameOrEmail.message}
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="password">رمز عبور</Label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <Input
                    id="password"
                    type="password"
                    dir="ltr"
                    placeholder="••••••••"
                    className="h-10 pr-9 text-left"
                    {...register('password')}
                  />
                </div>
                {errors.password && (
                  <p className="text-xs font-medium text-rose-600">
                    {errors.password.message}
                  </p>
                )}
              </div>

              <Button
                type="submit"
                size="lg"
                className="mt-2 w-full"
                disabled={isLoading}
              >
                {isLoading ? (
                  'در حال بررسی اطلاعات...'
                ) : (
                  <>
                    <span>ورود به سیستم</span>
                    <ArrowLeft className="h-4 w-4" />
                  </>
                )}
              </Button>
            </form>
          </CardContent>

          <CardFooter className="border-t border-slate-100 bg-slate-50/70 px-5 py-3.5 rounded-b-xl">
            <div className="flex w-full items-center justify-between gap-2 text-xs text-slate-500">
              <span className="inline-flex items-center gap-1.5 font-medium text-slate-600">
                <ShieldCheck className="h-3.5 w-3.5 text-indigo-600" />
                حساب مدیر سیستم:
              </span>
              <span dir="ltr" className="font-mono text-[11px] text-slate-600 tabular-nums">
                admin / Admin123!
              </span>
            </div>
          </CardFooter>
        </Card>
      </div>
    </div>
  );
}
