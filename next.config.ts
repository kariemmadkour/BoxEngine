import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./i18n/request.ts");

const nextConfig: NextConfig = {
  webpack(config, { isServer, webpack }) {
    if (!isServer) {
      // pptxgenjs bundles a Node-only code path (file writes on the server)
      // guarded by a runtime environment check, but webpack still tries to
      // resolve the imports statically for the client bundle. The package's
      // own "browser" field maps these to false, but Next's client webpack
      // config doesn't read aliasFields -- so strip the node: URI scheme
      // (an "unhandled scheme" webpack can't alias directly) down to the
      // bare specifier, then let resolve.fallback stub that out.
      config.plugins.push(
        new webpack.NormalModuleReplacementPlugin(/^node:/, (resource: { request: string }) => {
          resource.request = resource.request.replace(/^node:/, "");
        }),
      );
      config.resolve.fallback = {
        ...config.resolve.fallback,
        fs: false,
        https: false,
        http: false,
        path: false,
        os: false,
      };
    }
    return config;
  },
};

export default withNextIntl(nextConfig);
