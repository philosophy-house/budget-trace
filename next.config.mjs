/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // 開発サーバーだけ: public/sources に無い一次資料は、原本のストア（Vercel Blob・pipeline/lib/raw-store.ts）へ
  // 振り向ける。raw は git に無く、dev では配信コピーを作らないため（2026-12-11）。
  // ⚠ **本番には入れない** — 本番の /sources/ は「配ってよい資料だけ」をデプロイに含めている。ここを本番でも
  //   有効にすると、要許可の資料が自サーバーの URL で開けてしまう
  async rewrites() {
    if (process.env.NODE_ENV !== "development") return [];
    return {
      fallback: [
        { source: "/sources/:path*", destination: "https://olrehilc4vhtmlrq.public.blob.vercel-storage.com/raw/:path*" },
      ],
    };
  },
};

export default nextConfig;
