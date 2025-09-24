export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
}
// StratusDeck specific types
export interface CaproverServer {
  id: string;
  name: string;
  url: string;
  token: string; // This will be stored on the worker, not exposed to client after creation.
}
export interface CaproverApp {
  appName: string;
  description: string;
  isAppBuilding: boolean;
  notExposedAsWebApp: boolean;
  hasPersistentData: boolean;
  instanceCount: number;
  captainVersion: number;
  deployedImageName: string;
  ports: any[];
  envVars: any[];
  volumes: any[];
  appDeployToken: string;
  preDeployFunction: string;
  captainDefinitionRelativeFilePath: string;
}
export interface CaproverAppDefinition {
  appDefinition: {
    appName: string;
    hasPersistentData: boolean;
    description: string;
    instanceCount: number;
    captainVersion: number;
    notExposedAsWebApp: boolean;
    ports: { hostPort: number; containerPort: number }[];
    volumes: { volumeName: string; containerPath: string }[];
    envVars: { key: string; value: string }[];
    isAppBuilding: boolean;
    appDeployToken: string;
    preDeployFunction: string;
    captainDefinitionRelativeFilePath: string;
  };
  data: {
    imageName: string;
  };
}
export interface CaproverLog {
  logs: string; // Base64 encoded string
  isAppBuilding: boolean;
}
// Demo types from boilerplate - can be removed later
export interface User {
  id: string;
  name: string;
}
export interface Chat {
  id: string;
  title: string;
}
export interface ChatMessage {
  id: string;
  chatId: string;
  userId: string;
  text: string;
  ts: number; // epoch millis
}