declare module "virtual:astro-icon-bridge" {
  const icons: import("./integration").IconBridgeCollectionMap;
  export default icons;
  export const config: import("./integration").IconBridgeVirtualConfig;
}
