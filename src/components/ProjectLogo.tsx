
import { Utensils } from 'lucide-react';
import Link from 'next/link';

export function ProjectLogo() {
  return (
    <Link href="/" className="flex items-center gap-2">
      <div className="p-2 bg-primary/10 rounded-full">
        <Utensils className="h-6 w-6 text-primary" />
      </div>
      <h1 className="text-xl font-bold text-primary tracking-tighter">Hall 12 HMP</h1>
    </Link>
  );
}
