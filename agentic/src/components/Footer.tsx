"use client";

export function Footer() {
  return (
    <footer className="mt-16 flex flex-col items-center gap-4 rounded-t-3xl border border-white/10 bg-black/40 px-6 py-10 text-xs text-white/50">
      <p className="uppercase tracking-[0.3em] text-white/30">
        Liminal Atlas
      </p>
      <p className="max-w-2xl text-center text-white/60">
        Crafted for editors and directors who need evocative, identity-safe
        imagery on demand. Export, grade, and cut into your timeline within
        minutes.
      </p>
      <p>© {new Date().getFullYear()} Liminal Atlas. Built for documentary storytellers.</p>
    </footer>
  );
}
