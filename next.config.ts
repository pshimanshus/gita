import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // The floating dev badge overlaps content on a 430px viewport, which is the
  // only width that matters for this product. Off so the prototype can be
  // reviewed and screenshotted at phone size.
  devIndicators: false,
};

export default nextConfig;
