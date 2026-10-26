/** @type {import('next').NextConfig} */
// const nextConfig = {
//   images: {
//     loader: "custom",
//     loaderFile: "./image-loader.js",
//     deviceSizes: [400, 600, 800, 1100, 1440],
//     imageSizes: [],
//     remotePatterns: [{ protocol: "https", hostname: "**" }],
//   },
// };

const nextConfig = {
  images: {
    loader: "custom",
    loaderFile: "./image-loader.js",
    deviceSizes: [400, 600, 800, 1100, 1440],
    imageSizes: [],
  },
};

export default nextConfig;
