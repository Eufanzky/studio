
'use client';

import { useState, useTransition } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Loader2, Sparkles } from 'lucide-react';

import { getPlanetSuggestion } from '@/app/actions';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import type { SuggestPlanetPlacementOutput } from '@/ai/flows/suggest-planet-placement';

const formSchema = z.object({
  planetName: z.string().min(2, {
    message: 'Planet name must be at least 2 characters.',
  }),
});

type PlanetSuggestionFormProps = {
  existingPlanetDistances: number[];
  sunDistanceMax: number;
};

export default function PlanetSuggestionForm({
  existingPlanetDistances,
  sunDistanceMax,
}: PlanetSuggestionFormProps) {
  const [isPending, startTransition] = useTransition();
  const [suggestion, setSuggestion] = useState<SuggestPlanetPlacementOutput | null>(null);
  const { toast } = useToast();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      planetName: '',
    },
  });

  function onSubmit(values: z.infer<typeof formSchema>) {
    setSuggestion(null);
    startTransition(async () => {
      const result = await getPlanetSuggestion({
        planetName: values.planetName,
        existingPlanetDistances,
        sunDistanceMax,
      });

      if ('error' in result) {
        toast({
          variant: 'destructive',
          title: 'Error',
          description: result.error,
        });
      } else {
        setSuggestion(result);
      }
    });
  }

  return (
    <Card className="bg-card/80 backdrop-blur-sm border-white/20">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Sparkles className="text-accent" />
          AI Planet Placement Assistant
        </CardTitle>
        <CardDescription>
          Want to add a new planet? Enter its name and our AI will suggest the perfect orbit.
        </CardDescription>
      </CardHeader>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)}>
          <CardContent>
            <FormField
              control={form.control}
              name="planetName"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>New Planet Name</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g., Kepler-186f" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </CardContent>
          <CardFooter className="flex justify-between">
            <Button type="submit" disabled={isPending}>
              {isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Thinking...
                </>
              ) : (
                'Suggest Placement'
              )}
            </Button>
          </CardFooter>
        </form>
      </Form>
      {suggestion && (
        <div className="p-6 pt-0">
          <Card className="bg-background/50">
            <CardHeader>
              <CardTitle className="text-lg">AI Suggestion for {form.getValues('planetName')}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <p className="text-sm font-semibold text-muted-foreground">Suggested Distance from Sun</p>
                <p className="text-2xl font-bold text-accent">
                  {suggestion.suggestedDistance.toFixed(2)} units
                </p>
              </div>
              <div>
                <p className="text-sm font-semibold text-muted-foreground">Reasoning</p>
                <p className="text-sm">{suggestion.reasoning}</p>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </Card>
  );
}
