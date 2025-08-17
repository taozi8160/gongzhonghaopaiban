import { useState, useCallback, useEffect } from 'react';
import { THEME_CONFIGS, getThemeById, getDefaultTheme, type StyleConfig } from '../lib/styles';

interface UseThemeReturn {
  currentTheme: StyleConfig;
  setTheme: (themeId: string) => void;
  availableThemes: StyleConfig[];
  themeId: string;
}

const THEME_STORAGE_KEY = 'wechat-editor-theme';

export function useTheme(): UseThemeReturn {
  // 从localStorage获取保存的主题ID
  const getSavedThemeId = (): string => {
    try {
      return localStorage.getItem(THEME_STORAGE_KEY) || 'avocado';
    } catch {
      return 'avocado';
    }
  };

  const [themeId, setThemeId] = useState<string>(getSavedThemeId);
  const [currentTheme, setCurrentTheme] = useState<StyleConfig>(() => {
    const savedThemeId = getSavedThemeId();
    return getThemeById(savedThemeId) || getDefaultTheme();
  });

  // 设置主题
  const setTheme = useCallback((newThemeId: string) => {
    const theme = getThemeById(newThemeId);
    if (theme) {
      setThemeId(newThemeId);
      setCurrentTheme(theme);
      
      // 保存到localStorage
      try {
        localStorage.setItem(THEME_STORAGE_KEY, newThemeId);
      } catch (error) {
        console.warn('无法保存主题设置到localStorage:', error);
      }
    }
  }, []);

  // 监听localStorage变化（多标签页同步）
  useEffect(() => {
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === THEME_STORAGE_KEY && e.newValue) {
        const newThemeId = e.newValue;
        const theme = getThemeById(newThemeId);
        if (theme && newThemeId !== themeId) {
          setThemeId(newThemeId);
          setCurrentTheme(theme);
        }
      }
    };

    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, [themeId]);

  return {
    currentTheme,
    setTheme,
    availableThemes: THEME_CONFIGS,
    themeId
  };
}