import { useState, useCallback } from 'react';
import { copyToClipboard } from '../lib/utils';

interface UseCopyToClipboardReturn {
  isCopied: boolean;
  copyText: (text: string) => Promise<boolean>;
  resetCopyStatus: () => void;
}

export function useCopyToClipboard(): UseCopyToClipboardReturn {
  const [isCopied, setIsCopied] = useState(false);

  const copyText = useCallback(async (text: string): Promise<boolean> => {
    try {
      const success = await copyToClipboard(text);
      if (success) {
        setIsCopied(true);
        // 3秒后重置状态
        setTimeout(() => setIsCopied(false), 3000);
      }
      return success;
    } catch (error) {
      console.error('复制失败:', error);
      return false;
    }
  }, []);

  const resetCopyStatus = useCallback(() => {
    setIsCopied(false);
  }, []);

  return {
    isCopied,
    copyText,
    resetCopyStatus
  };
}