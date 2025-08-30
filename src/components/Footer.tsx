
import Link from "next/link";
import { ProjectLogo } from "./ProjectLogo";
import { Separator } from "./ui/separator";
import { Briefcase, Mail, Instagram } from "lucide-react";

export function Footer() {
  return (
    <footer className="bg-card text-card-foreground border-t mt-auto">
      <div className="container mx-auto px-4 py-8">
        <div className="grid md:grid-cols-2 gap-8 text-center md:text-left mb-8">
          <div className="flex flex-col items-center md:items-start">
            <ProjectLogo />
            <p className="text-sm text-muted-foreground max-w-xs mt-[-1rem]">A system to manage hall activities for Hall 12.</p>
          </div>
          <div className="md:justify-self-end space-y-4 md:space-y-0">
            <h3 className="font-semibold text-foreground mb-4">Quick Links</h3>
            <ul className="space-y-2 text-sm">
              <li><Link href="/auth" className="text-muted-foreground hover:text-primary">Login</Link></li>
              <li><Link href="/auth?tab=signup" className="text-muted-foreground hover:text-primary">Sign Up</Link></li>
            </ul>
          </div>
        </div>
        <Separator className="my-6" />
        <div className="text-center text-sm text-muted-foreground">
          <p>&copy; {new Date().getFullYear()} Hall 12 HMP. All Rights Reserved.</p>
          <p>Developed by Pushpender, Webmaster, HEC.</p>
        </div>
        <div className="mt-6 flex justify-center items-center gap-4">
            <a href="#" target="_blank" rel="noopener noreferrer" className="text-muted-foreground hover:text-primary">
                <Briefcase size={20} />
                <span className="sr-only">Portfolio</span>
            </a>
            <a href="mailto:youremail@example.com" className="text-muted-foreground hover:text-primary">
                <Mail size={20} />
                <span className="sr-only">Email</span>
            </a>
            <a href="#" target="_blank" rel="noopener noreferrer" className="text-muted-foreground hover:text-primary">
                <Instagram size={20} />
                <span className="sr-only">Instagram</span>
            </a>
        </div>
      </div>
    </footer>
  );
}
