
'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { TobaccoLeafIcon } from '@/components/icons/tobacco-leaf-icon';

const formSchema = z.object({
  username: z.string().min(1, { message: 'El usuario es requerido.' }),
  password: z.string().min(1, { message: 'La contraseña es requerida.' }),
});

type LoginFormValues = z.infer<typeof formSchema>;

export default function LoginPage() {
  const router = useRouter();
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const form = useForm<LoginFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      username: '',
      password: '',
    },
  });

  const handleSubmit = (values: LoginFormValues) => {
    setIsSubmitting(true);
    // Simulate API call
    setTimeout(() => {
      if (values.username === 'admin' && values.password === '1234567') {
        sessionStorage.setItem('isAdminAuthenticated', 'true');
        router.push('/admin');
      } else {
        toast({
          variant: 'destructive',
          title: 'Error de autenticación',
          description: 'Usuario o contraseña incorrectos.',
        });
      }
      setIsSubmitting(false);
    }, 500);
  };

  return (
    <main className="container mx-auto flex min-h-screen flex-col items-center justify-center p-4">
        <header className="mb-8 flex flex-col items-center text-center">
            <TobaccoLeafIcon className="h-16 w-16 text-primary" />
            <h1 className="mt-4 font-headline text-4xl font-bold md:text-6xl">
                Acceso de Administrador
            </h1>
        </header>
        <Card className="w-full max-w-sm">
        <CardHeader>
            <CardTitle>Iniciar Sesión</CardTitle>
            <CardDescription>Ingresa tus credenciales para ver los resultados.</CardDescription>
        </CardHeader>
        <CardContent>
            <Form {...form}>
            <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-6">
                <FormField
                control={form.control}
                name="username"
                render={({ field }) => (
                    <FormItem>
                    <FormLabel>Usuario</FormLabel>
                    <FormControl>
                        <Input placeholder="admin" {...field} disabled={isSubmitting} />
                    </FormControl>
                    <FormMessage />
                    </FormItem>
                )}
                />
                <FormField
                control={form.control}
                name="password"
                render={({ field }) => (
                    <FormItem>
                    <FormLabel>Contraseña</FormLabel>
                    <FormControl>
                        <Input type="password" placeholder="********" {...field} disabled={isSubmitting} />
                    </FormControl>
                    <FormMessage />
                    </FormItem>
                )}
                />
                <Button type="submit" className="w-full" disabled={isSubmitting}>
                {isSubmitting ? 'Ingresando...' : 'Ingresar'}
                </Button>
            </form>
            </Form>
        </CardContent>
        </Card>
    </main>
  );
}
