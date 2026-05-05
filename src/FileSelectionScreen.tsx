import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { FolderOpen, Sparkles, Shield, Lock, Clock, XCircle } from 'lucide-react';

interface FileSelectionScreenProps {
  onFileSelected: (filePath: string) => void;
}

const FileSelectionScreen: React.FC<FileSelectionScreenProps> = ({ onFileSelected }) => {
  const [recentFiles, setRecentFiles] = useState<string[]>([]);

  useEffect(() => {
    const saved = localStorage.getItem('recentVaults');
    if (saved) {
      setRecentFiles(JSON.parse(saved));
    }
  }, []);

  const saveToRecent = (filePath: string) => {
    setRecentFiles(prev => {
      const filtered = prev.filter(f => f !== filePath);
      const updated = [filePath, ...filtered].slice(0, 5);
      localStorage.setItem('recentVaults', JSON.stringify(updated));
      return updated;
    });
  };

  const removeFromRecent = (e: React.MouseEvent, filePath: string) => {
    e.stopPropagation();
    setRecentFiles(prev => {
      const updated = prev.filter(f => f !== filePath);
      localStorage.setItem('recentVaults', JSON.stringify(updated));
      return updated;
    });
  };

  const handleOpenVault = async () => {
    const result = await window.electronAPI.openFileDialog();
    if (!result.canceled && result.filePaths.length > 0) {
      const path = result.filePaths[0];
      saveToRecent(path);
      onFileSelected(path);
    }
  };

  const handleCreateVault = async () => {
    const result = await window.electronAPI.saveFileDialog();
    if (!result.canceled && result.filePath) {
      saveToRecent(result.filePath);
      onFileSelected(result.filePath);
    }
  };

  const handleSelectRecent = (filePath: string) => {
    saveToRecent(filePath);
    onFileSelected(filePath);
  };

  const getFileName = (path: string) => {
    const parts = path.split(/[/\\]/);
    return parts[parts.length - 1];
  };

  useEffect(() => {
    const unsubscribeOpen = window.electronAPI.onMenuOpenVault(handleOpenVault);
    const unsubscribeCreate = window.electronAPI.onMenuCreateVault(handleCreateVault);
    
    return () => {
      unsubscribeOpen();
      unsubscribeCreate();
    };
  }, [onFileSelected]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 via-purple-900/20 to-slate-900">
      <div className="absolute inset-0 overflow-hidden">
        <motion.div
          className="absolute top-1/4 left-1/4 w-96 h-96 bg-purple-500/20 rounded-full blur-3xl"
          animate={{
            scale: [1, 1.2, 1],
            opacity: [0.3, 0.5, 0.3],
          }}
          transition={{
            duration: 8,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
        />
        <motion.div
          className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-blue-500/20 rounded-full blur-3xl"
          animate={{
            scale: [1.2, 1, 1.2],
            opacity: [0.3, 0.5, 0.3],
          }}
          transition={{
            duration: 10,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
        />
      </div>

      <div className="relative z-10 text-center px-8">
        <motion.div
          initial={{ y: -30, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.6 }}
          className="mb-12"
        >
          <div className="flex items-center justify-center mb-6">
            <Shield className="w-16 h-16 text-purple-400" />
          </div>
          <h1 className="text-5xl font-bold mb-4 bg-gradient-to-r from-purple-400 to-blue-400 bg-clip-text text-transparent">
            密码管理器 @linljerry
          </h1>
          <p className="text-slate-400 text-lg">安全存储您的密码，本地加密保护</p>
        </motion.div>

        <div className="flex flex-col gap-8 max-w-4xl mx-auto">
          {recentFiles.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
            >
              <div className="flex items-center gap-2 mb-4">
                <Clock className="w-5 h-5 text-purple-400" />
                <h3 className="text-lg font-semibold text-slate-300">最近打开</h3>
              </div>
              <div className="grid gap-3">
                {recentFiles.map((filePath, index) => (
                  <motion.button
                    key={filePath}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.4 + index * 0.1 }}
                    whileHover={{ scale: 1.02, x: 4 }}
                    onClick={() => handleSelectRecent(filePath)}
                    className="group relative w-full flex items-center justify-between p-4 bg-slate-800/80 backdrop-blur-sm rounded-xl border border-slate-700 hover:border-purple-500/50 transition-all duration-300"
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 bg-purple-500/20 rounded-lg flex items-center justify-center">
                        <Lock className="w-5 h-5 text-purple-400" />
                      </div>
                      <div className="text-left">
                        <p className="text-white font-medium">{getFileName(filePath)}</p>
                        <p className="text-slate-500 text-sm truncate max-w-[300px]">{filePath}</p>
                      </div>
                    </div>
                    <button
                      onClick={(e) => removeFromRecent(e, filePath)}
                      className="p-2 text-slate-500 hover:text-red-400 hover:bg-red-500/10 rounded-lg opacity-0 group-hover:opacity-100 transition-all"
                    >
                      <XCircle className="w-5 h-5" />
                    </button>
                  </motion.button>
                ))}
              </div>
            </motion.div>
          )}

          <div className="flex flex-col md:flex-row gap-6 justify-center items-center">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={handleOpenVault}
              className="group relative w-80 p-8 bg-slate-800/80 backdrop-blur-sm rounded-2xl border border-slate-700 hover:border-purple-500/50 transition-all duration-300"
            >
              <div className="absolute inset-0 bg-gradient-to-r from-purple-500/10 to-blue-500/10 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity" />
              <FolderOpen className="w-12 h-12 text-purple-400 mx-auto mb-4 group-hover:text-purple-300 transition-colors" />
              <h2 className="text-2xl font-semibold mb-2 text-white">打开密码本</h2>
              <p className="text-slate-400 text-sm">选择已有的 .vault 文件</p>
            </motion.button>

            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={handleCreateVault}
              className="group relative w-80 p-8 bg-gradient-to-br from-purple-600/80 to-blue-600/80 backdrop-blur-sm rounded-2xl border border-purple-500/30 hover:border-purple-400/50 transition-all duration-300"
            >
              <div className="absolute inset-0 bg-white/10 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity" />
              <Sparkles className="w-12 h-12 text-yellow-300 mx-auto mb-4 group-hover:text-yellow-200 transition-colors" />
              <h2 className="text-2xl font-semibold mb-2 text-white">创建新密码本</h2>
              <p className="text-purple-100/80 text-sm">设置新的加密密码库</p>
            </motion.button>
          </div>
        </div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.8, duration: 0.6 }}
          className="mt-12 flex items-center justify-center gap-2 text-slate-500"
        >
          <Lock className="w-4 h-4" />
          <span className="text-sm">采用 AES-256-GCM 军事级加密</span>
        </motion.div>
      </div>
    </div>
  );
};

export default FileSelectionScreen;
