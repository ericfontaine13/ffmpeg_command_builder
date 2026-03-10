export default function Navbar() {
  return (
    <nav
      style={{ borderBottom: "1px solid #333333" }}
      className="w-full py-4"
    >
      <div className="max-w-[960px] mx-auto px-6 flex items-center justify-between">
        {/* Logo */}
        <a
          href="/"
          className="flex items-center gap-3"
          style={{ textDecoration: "none" }}
        >
          <div className="w-5 h-5 grid grid-cols-2 gap-0.5" aria-hidden="true">
            <div className="bg-[#00D692] rounded-sm" />
            <div className="bg-[#00D692] rounded-sm opacity-60" />
            <div className="bg-[#00D692] rounded-sm opacity-60" />
            <div className="bg-[#00D692] rounded-sm" />
          </div>
          <span className="text-white text-sm font-bold tracking-widest uppercase">
            FFMPEG<span style={{ color: "#00D692" }}>.COOL</span>
          </span>
        </a>
      </div>
    </nav>
  );
}
