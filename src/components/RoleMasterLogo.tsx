import { Utensils } from 'lucide-react';

export function ProjectLogo() {
  return (
    <div className="flex items-center justify-center gap-2 mb-6">
      <div className="p-2 bg-primary/10 rounded-full">
        <Utensils className="h-8 w-8 text-primary" />
      </div>
      <h1 className="text-3xl font-bold text-primary tracking-tighter">Hall 12 HMP</h1>
    </div>
  );
}
