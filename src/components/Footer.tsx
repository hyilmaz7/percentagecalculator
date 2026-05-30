export default function Footer() {
  return (
    <footer className="mt-auto border-t border-slate-200 bg-white">
      <div className="max-w-5xl mx-auto px-4 py-8 flex flex-col items-center gap-3">
        <p className="text-sm text-slate-500">
          Built for fast, accurate percentage calculations
        </p>
        <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-1 text-sm text-slate-500">
          <span>&copy; {new Date().getFullYear()} Percentage Calculator</span>
          <a
            href="/privacy"
            className="hover:text-blue-600 transition-colors underline-offset-2 hover:underline"
          >
            Privacy Policy
          </a>
          <a
            href="/contact"
            className="hover:text-blue-600 transition-colors underline-offset-2 hover:underline"
          >
            Contact
          </a>
        </div>
      </div>
    </footer>
  );
}
