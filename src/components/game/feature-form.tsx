'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Form, FormControl, FormField, FormItem } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Send } from 'lucide-react';

const formSchema = z.object({
  features: z.array(z.string()).length(15),
});

type FeatureFormValues = z.infer<typeof formSchema>;

type FeatureFormProps = {
  onSubmit: (values: string[]) => void;
  isSubmitting: boolean;
};

export function FeatureForm({ onSubmit, isSubmitting }: FeatureFormProps) {
  const form = useForm<FeatureFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      features: Array(15).fill(''),
    },
  });

  const handleSubmit = (values: FeatureFormValues) => {
    onSubmit(values.features);
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(handleSubmit)} className="flex h-full flex-col">
        <ScrollArea className="flex-grow pr-4">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {Array.from({ length: 15 }).map((_, index) => (
              <FormField
                key={index}
                control={form.control}
                name={`features.${index}`}
                render={({ field }) => (
                  <FormItem>
                    <FormControl>
                      <Input
                        placeholder={`Característica ${index + 1}`}
                        {...field}
                        className="text-base"
                        disabled={isSubmitting}
                      />
                    </FormControl>
                  </FormItem>
                )}
              />
            ))}
          </div>
        </ScrollArea>
        <div className="mt-6 flex justify-center">
          <Button type="submit" size="lg" disabled={isSubmitting}>
            <Send className="mr-2 h-5 w-5" />
            Validar Respuestas
          </Button>
        </div>
      </form>
    </Form>
  );
}
