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
import { User, Lock } from 'lucide-react';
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
    <div className="flex min-h-screen items-center justify-center bg-muted px-4">
      <Card className="w-full max-w-md">
        <CardHeader className="space-y-1">
          <CardTitle className="text-2xl font-bold text-balance">ورود به سیستم</CardTitle>
          <CardDescription>لطفاً نام کاربری و رمز عبور خود را وارد کنید.</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="usernameOrEmail">نام کاربری یا ایمیل</Label>
              <div className="flex items-center gap-2 pl-3 border border-input rounded-lg focus-within:border-ring focus-within:ring-1 focus-within:ring-ring">
                <User className="h-4 w-4 text-muted-foreground" />
                <Input
                  id="usernameOrEmail"
                  placeholder="admin"
                  {...register('usernameOrEmail')}
                />
              </div>
              {errors.usernameOrEmail && (
                <p className="text-xs text-destructive">{errors.usernameOrEmail.message}</p>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">رمز عبور</Label>
              <div className="flex items-center gap-2 pl-3 border border-input rounded-lg focus-within:border-ring focus-within:ring-1 focus-within:ring-ring">
                <Lock className="h-4 w-4 text-muted-foreground" />
                <Input
                  id="password"
                  type="password"
                  placeholder="••••••••"
                  {...register('password')}
                />
              </div>
              {errors.password && (
                <p className="text-xs text-destructive">{errors.password.message}</p>
              )}
            </div>
            <Button type="submit" className="w-full" disabled={isLoading}>
              {isLoading ? 'در حال ورود...' : 'ورود'}
            </Button>
          </form>
        </CardContent>
        <CardFooter>
          <p className="text-xs text-muted-foreground">
            کاربر ادمین: <span className="font-medium">admin</span> | رمز عبور: <span className="font-medium">Admin123!</span>
          </p>
        </CardFooter>
      </Card>
    </div>
  );
}
