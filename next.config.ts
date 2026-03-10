import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "export",   // pre-renders everything to static HTML/CSS/JS — no Node server needed
  trailingSlash: true,
};

export default nextConfig;
