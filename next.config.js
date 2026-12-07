/** @type {import('next').NextConfig} */
module.exports = {
  // Always fetch fresh page data when navigating between pages (so new videos and products show up straight away).
  experimental: { staleTimes: { dynamic: 0 } },
};
