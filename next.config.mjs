/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    optimizePackageImports: ["lucide-react", "framer-motion", "recharts", "jspdf", "jspdf-autotable"],
  },
};

export default nextConfig;
