export interface ElectronAPI {
  openFileDialog: () => Promise<{
    canceled: boolean;
    filePaths: string[];
  }>;
  saveFileDialog: () => Promise<{
    canceled: boolean;
    filePath?: string;
  }>;
  readVault: (filePath: string) => Promise<{
    success: boolean;
    data?: number[];
    error?: string;
  }>;
  writeVault: (filePath: string, data: number[]) => Promise<{
    success: boolean;
    error?: string;
  }>;
  onMenuOpenVault: (callback: () => void) => () => void;
  onMenuCreateVault: (callback: () => void) => () => void;
}

declare global {
  interface Window {
    electronAPI: ElectronAPI;
  }
}

export {};
