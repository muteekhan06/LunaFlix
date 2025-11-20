import Link from 'next/link';

export default function Footer() {
  return (
    <footer className="w-full border-t border-border bg-bg/50 backdrop-blur-sm">
      <div className="container mx-auto flex flex-col md:flex-row justify-between items-center p-8 gap-6">
        <div className="text-center md:text-left">
          <p className="text-sm text-muted-foreground">
            © {new Date().getFullYear()} StreamHub. All Rights Reserved.
          </p>
          <p className="text-xs text-muted-foreground mt-2">
            Powered by{" "}
            <a
              href="https://www.themoviedb.org/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-accent hover:underline"
            >
              TMDB API
            </a>
            . This site does not store any files on its server.
          </p>
        </div>
        <div className="flex flex-wrap justify-center gap-4 md:gap-6">
          <Link href="/about" className="text-sm text-muted-foreground hover:text-text transition-colors">About</Link>
          <a href="#" target="_blank" rel="noopener noreferrer" className="text-sm text-muted-foreground hover:text-text transition-colors">Support ☕</a>
          <a href="#" target="_blank" rel="noopener noreferrer" className="text-sm text-muted-foreground hover:text-text transition-colors">GitHub</a>
          <Link href="/privacy" className="text-sm text-muted-foreground hover:text-text transition-colors">Privacy</Link>
        </div>
      </div>
    </footer>
  );
}