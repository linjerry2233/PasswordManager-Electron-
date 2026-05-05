import React, { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import FileSelectionScreen from './FileSelectionScreen';
import LoginScreen from './LoginScreen';
import Dashboard from './Dashboard';
import { CryptoService, VaultData } from './CryptoService';

type AppState = 'file-selection' | 'login' | 'dashboard';

const App: React.FC = () => {
  const [appState, setAppState] = useState<AppState>('file-selection');
  const [vaultPath, setVaultPath] = useState<string>('');
  const [vaultData, setVaultData] = useState<VaultData | null>(null);
  const [masterPassword, setMasterPassword] = useState<string>('');

  const handleFileSelected = useCallback((filePath: string) => {
    setVaultPath(filePath);
    setAppState('login');
  }, []);

  const handleLoginSuccess = useCallback((data: VaultData, password: string) => {
    setVaultData(data);
    setMasterPassword(password);
    setAppState('dashboard');
  }, []);

  const handleLock = useCallback(() => {
    setVaultData(null);
    setMasterPassword('');
    setAppState('file-selection');
  }, []);

  const handleSaveVault = useCallback(async (data: VaultData) => {
    try {
      const { header, ciphertext } = await CryptoService.encryptVault(data, masterPassword);
      const serialized = CryptoService.serializeVault(header, ciphertext);
      const result = await window.electronAPI.writeVault(vaultPath, Array.from(serialized));
      if (result.success) {
        setVaultData(data);
        return true;
      }
      return false;
    } catch (error) {
      console.error('Failed to save vault:', error);
      return false;
    }
  }, [vaultPath, masterPassword]);

  return (
    <div className="min-h-screen bg-slate-900 text-white">
      <AnimatePresence mode="wait">
        {appState === 'file-selection' && (
          <motion.div
            key="file-selection"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.05 }}
            transition={{ duration: 0.3 }}
          >
            <FileSelectionScreen onFileSelected={handleFileSelected} />
          </motion.div>
        )}
        {appState === 'login' && (
          <motion.div
            key="login"
            initial={{ opacity: 0, x: 100 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -100 }}
            transition={{ duration: 0.3 }}
          >
            <LoginScreen
              vaultPath={vaultPath}
              onLoginSuccess={handleLoginSuccess}
              onBack={() => setAppState('file-selection')}
            />
          </motion.div>
        )}
        {appState === 'dashboard' && vaultData && (
          <motion.div
            key="dashboard"
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -50 }}
            transition={{ duration: 0.3 }}
          >
            <Dashboard
              vaultPath={vaultPath}
              vaultData={vaultData}
              onLock={handleLock}
              onSave={handleSaveVault}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default App;
