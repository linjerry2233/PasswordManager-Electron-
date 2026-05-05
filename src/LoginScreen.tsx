import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Lock, Unlock, ArrowLeft, Eye, EyeOff, FileText, CheckCircle2 } from 'lucide-react';
import { CryptoService, VaultData } from './CryptoService';

interface LoginScreenProps {
  vaultPath: string;
  onLoginSuccess: (data: VaultData, password: string) => void;
  onBack: () => void;
}

const LoginScreen: React.FC<LoginScreenProps> = ({ vaultPath, onLoginSuccess, onBack }) => {
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [isNewFile, setIsNewFile] = useState(false);
  const [attemptCount, setAttemptCount] = useState(0);
  const [cooldownTime, setCooldownTime] = useState(0);
  const [showSuccess, setShowSuccess] = useState(false);

  useEffect(() => {
    const checkFileExists = async () => {
      const result = await window.electronAPI.readVault(vaultPath);
      setIsNewFile(!result.success);
    };
    checkFileExists();
  }, [vaultPath]);

  useEffect(() => {
    if (cooldownTime > 0) {
      const timer = setTimeout(() => setCooldownTime(cooldownTime - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [cooldownTime]);

  const getFileName = (path: string) => {
    const parts = path.split(/[/\\]/);
    return parts[parts.length - 1];
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isLoading || cooldownTime > 0) return;
    if (!password) {
      setError('请输入密码');
      return;
    }

    setIsLoading(true);
    setError('');

    try {
      if (isNewFile) {
        const initialData: VaultData = { entries: [] };
        const { header, ciphertext } = await CryptoService.encryptVault(initialData, password);
        const serialized = CryptoService.serializeVault(header, ciphertext);
        const writeResult = await window.electronAPI.writeVault(vaultPath, Array.from(serialized));
        if (!writeResult.success) {
          throw new Error('创建文件失败');
        }
        setShowSuccess(true);
        setTimeout(() => {
          onLoginSuccess(initialData, password);
        }, 800);
      } else {
        const readResult = await window.electronAPI.readVault(vaultPath);
        if (!readResult.success || !readResult.data) {
          throw new Error('读取文件失败');
        }
        const fileBuffer = new Uint8Array(readResult.data);
        const data = await CryptoService.decryptVault(fileBuffer, password);
        setShowSuccess(true);
        setTimeout(() => {
          onLoginSuccess(data, password);
        }, 800);
      }
      setAttemptCount(0);
    } catch (err) {
      const newAttemptCount = attemptCount + 1;
      setAttemptCount(newAttemptCount);
      const errorMsg = err instanceof Error ? err.message : '验证失败';
      setError(errorMsg);
      if (newAttemptCount >= 3) {
        const cooldown = Math.min(Math.pow(2, newAttemptCount - 3) * 1000, 60000);
        setCooldownTime(Math.floor(cooldown / 1000));
      }
    } finally {
      setIsLoading(false);
    }
  };

  if (showSuccess) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-900">
        <motion.div
          initial={{ scale: 0.5, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="text-center"
        >
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 0.6, ease: 'easeInOut' }}
          >
            <CheckCircle2 className="w-24 h-24 text-green-400 mx-auto mb-6" />
          </motion.div>
          <h2 className="text-3xl font-bold text-white mb-2">解锁成功</h2>
          <p className="text-slate-400">正在进入...</p>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 via-purple-900/10 to-slate-900">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md mx-4"
      >
        <button
          onClick={onBack}
          className="mb-8 flex items-center gap-2 text-slate-400 hover:text-white transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
          <span>返回</span>
        </button>

        <div className="bg-slate-800/80 backdrop-blur-sm rounded-3xl p-8 border border-slate-700">
          <div className="text-center mb-8">
            <div className="w-16 h-16 bg-gradient-to-br from-purple-500 to-blue-500 rounded-2xl flex items-center justify-center mx-auto mb-4">
              {isNewFile ? <FileText className="w-8 h-8 text-white" /> : <Lock className="w-8 h-8 text-white" />}
            </div>
            <h1 className="text-2xl font-bold text-white mb-2">
              {isNewFile ? '设置密码' : '输入密码'}
            </h1>
            <div className="flex items-center justify-center gap-2 text-slate-400 text-sm">
              <FileText className="w-4 h-4" />
              <span className="truncate max-w-[250px]">{getFileName(vaultPath)}</span>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">
                {isNewFile ? '主密码' : '密码'}
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  disabled={isLoading || cooldownTime > 0}
                  className="w-full px-4 py-3 bg-slate-700/50 border border-slate-600 rounded-xl text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent disabled:opacity-50 disabled:cursor-not-allowed"
                  placeholder={isNewFile ? '请设置强密码' : '请输入密码'}
                  autoFocus
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white transition-colors"
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </div>

            <AnimatePresence>
              {error && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="bg-red-500/10 border border-red-500/30 rounded-xl p-4"
                >
                  <p className="text-red-400 text-sm">{error}</p>
                </motion.div>
              )}
            </AnimatePresence>

            {cooldownTime > 0 && (
              <div className="text-center py-2">
                <p className="text-yellow-400 text-sm">请等待 {cooldownTime} 秒后重试</p>
              </div>
            )}

            <motion.button
              whileHover={!isLoading && cooldownTime === 0 ? { scale: 1.02 } : {}}
              whileTap={!isLoading && cooldownTime === 0 ? { scale: 0.98 } : {}}
              type="submit"
              disabled={isLoading || cooldownTime > 0}
              className="w-full py-3 bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-500 hover:to-blue-500 rounded-xl text-white font-semibold transition-all duration-200 flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? (
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                  className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full"
                />
              ) : (
                <>
                  <Unlock className="w-5 h-5" />
                  <span>{isNewFile ? '创建' : '解锁'}</span>
                </>
              )}
            </motion.button>
          </form>
        </div>
      </motion.div>
    </div>
  );
};

export default LoginScreen;
