// Frontend-specific types for StratusDeck
export interface CaproverApp {
  appName: string;
  description: string;
  isAppBuilding: boolean;
  notExposedAsWebApp: boolean;
  hasPersistentData: boolean;
  captainDefinitionRelativeFilePath: string;
  ports: {
    containerPort: number;
    hostPort: number;
  }[];
  instanceCount: number;
  captainVersion: number;
  deployedImageName: string;
  envVars: {
    key: string;
    value: string;
  }[];
  volumes: {
    volumeName: string;
    containerPath: string;
  }[];
  appDeployToken: string;
  preDeployFunction: string;
}
export interface MarketplaceApp {
  name: string;
  description: string;
  logoUrl: string;
  officialUrl: string;
  tags: string[];
}