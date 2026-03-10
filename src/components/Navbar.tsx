export default function Navbar() {
  return (
    <nav className="border-b border-[#2a2a2a] px-6 py-4">
      <div className="max-w-5xl mx-auto flex items-center justify-between">
        <div className="flex items-center gap-1 text-sm font-bold tracking-widest">
          <span className="text-white">⚡ FFMPEG</span>
          <span className="text-[#00D692]">.BUILDER</span>
        </div>
        <div className="flex items-center gap-6 text-xs text-[#888] tracking-wider">
          <a href="https://metadata.cool" target="_blank" rel="noopener noreferrer"
            className="hover:text-white transition-colors">METADATA.COOL</a>
          <a href="https://chunkify.dev" target="_blank" rel="noopener noreferrer"
            className="hover:text-white transition-colors">CHUNKIFY.DEV</a>
        </div>
      </div>
    </nav>
  );
}
