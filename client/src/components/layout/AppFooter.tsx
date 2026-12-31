export function AppFooter() {
  const year = new Date().getFullYear()

  return (
    <footer className="bg-background text-muted-foreground mt-auto border-t px-4 py-4 text-sm md:px-6">
      <div className="flex flex-col items-center justify-between gap-2 sm:flex-row">
        <p>© {year} MyWorkspace. All rights reserved.</p>
        <nav className="flex items-center gap-4">
          <a
            href="#privacy"
            className="hover:text-foreground transition-colors"
          >
            Privacy
          </a>
          <a href="#terms" className="hover:text-foreground transition-colors">
            Terms
          </a>
          <a
            href="#support"
            className="hover:text-foreground transition-colors"
          >
            Support
          </a>
        </nav>
      </div>
    </footer>
  )
}
