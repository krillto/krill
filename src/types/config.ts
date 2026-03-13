export type Framework = "openclaw" | "claude-code" | "custom";

export interface InstalledConnector {
  name: string;
  version: string;
  installed_at: string;
}

export interface KrillConfig {
  $schema: string;
  connectors_dir: string;
  framework: Framework;
  typescript: boolean;
  auto_generate_skill: boolean;
  installed: InstalledConnector[];
}
