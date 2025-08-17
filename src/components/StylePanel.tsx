import React, { useState } from 'react';
import { ChevronDown, Palette } from 'lucide-react';
import { StyleConfig } from '../lib/styles';

interface StylePanelProps {
  currentTheme: StyleConfig;
  availableThemes: StyleConfig[];
  onThemeChange: (themeId: string) => void;
  selectedThemeId: string;
}

const StylePanel: React.FC<StylePanelProps> = ({
  currentTheme,
  availableThemes,
  onThemeChange,
  selectedThemeId
}) => {
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200">
      {/* 面板标题 */}
      <div className="border-b border-gray-200 p-4">
        <div className="flex items-center space-x-2">
          <Palette className="w-5 h-5 text-gray-600" />
          <h3 className="font-medium text-gray-900">样式主题</h3>
        </div>
      </div>
      


      {/* 主题选择下拉框 */}
      <div className="p-4 pb-6">
        <div className="relative">
          <button
            onClick={() => setIsDropdownOpen(!isDropdownOpen)}
            className="w-full flex items-center justify-between p-3 border border-gray-300 rounded-lg bg-white hover:border-gray-400 transition-colors"
          >
            <div className="flex items-center space-x-3">
              {/* 当前主题颜色预览 */}
              <div className="flex space-x-1">
                <div
                  className="w-4 h-4 rounded-full border border-gray-200"
                  style={{ backgroundColor: currentTheme.colors.primary }}
                />
                <div
                  className="w-4 h-4 rounded-full border border-gray-200"
                  style={{ backgroundColor: currentTheme.colors.secondary }}
                />
                <div
                  className="w-4 h-4 rounded-full border border-gray-200"
                  style={{ backgroundColor: currentTheme.colors.accent }}
                />
              </div>
              
              {/* 当前主题名称 */}
              <div>
                <span className="font-medium text-gray-900">{currentTheme.name}</span>
                <p className="text-sm text-gray-500">{currentTheme.description}</p>
              </div>
            </div>
            
            <ChevronDown className={`w-5 h-5 text-gray-400 transition-transform ${
              isDropdownOpen ? 'rotate-180' : ''
            }`} />
          </button>
          
          {/* 下拉选项 */}
          {isDropdownOpen && (
            <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-gray-200 rounded-lg shadow-lg z-10 max-h-80 overflow-y-auto">
              {availableThemes.map((theme) => {
                const isSelected = selectedThemeId === theme.id;
                
                return (
                  <div
                    key={theme.id}
                    onClick={() => {
                      onThemeChange(theme.id);
                      setIsDropdownOpen(false);
                    }}
                    className={`p-3 cursor-pointer transition-colors hover:bg-gray-50 ${
                      isSelected ? 'bg-blue-50 border-l-4 border-blue-500' : ''
                    }`}
                  >
                    <div className="flex items-center space-x-3">
                      {/* 颜色预览 */}
                      <div className="flex space-x-1">
                        <div
                          className="w-3 h-3 rounded-full border border-gray-200"
                          style={{ backgroundColor: theme.colors.primary }}
                        />
                        <div
                          className="w-3 h-3 rounded-full border border-gray-200"
                          style={{ backgroundColor: theme.colors.secondary }}
                        />
                        <div
                          className="w-3 h-3 rounded-full border border-gray-200"
                          style={{ backgroundColor: theme.colors.accent }}
                        />
                      </div>
                      
                      {/* 主题信息 */}
                      <div className="flex-1">
                        <h4 className="font-medium text-gray-900">{theme.name}</h4>
                        <p className="text-xs text-gray-500">{theme.description}</p>
                      </div>
                    </div>
                    
                    {/* 样式预览 */}
                    <div className="mt-3 space-y-2">
                      <div
                        className="text-xs font-medium"
                        style={{
                          color: theme.h2.color,
                          borderLeft: theme.h2.borderLeft,
                          paddingLeft: '6px'
                        }}
                      >
                        标题样式预览
                      </div>
                      
                      <div
                        className="text-xs leading-relaxed"
                        style={{
                          color: theme.paragraph.color,
                          lineHeight: theme.paragraph.lineHeight
                        }}
                      >
                        这是段落文本的预览效果，展示当前主题的文字颜色和行高设置。
                      </div>
                      
                      <div
                        className="text-xs font-medium"
                        style={{
                          color: theme.emphasis.color,
                          backgroundColor: theme.emphasis.background as string,
                          padding: '2px 6px',
                          borderRadius: '3px',
                          display: 'inline-block'
                        }}
                      >
                        重点强调
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* 当前主题信息 */}
      <div className="border-t border-gray-100 p-4 pt-6 bg-gray-50 rounded-b-lg mt-4">
        <div className="text-sm">
          <div className="flex justify-between items-center mb-3">
            <span className="text-gray-600">当前主题：</span>
            <span className="font-medium" style={{ color: currentTheme.colors.primary }}>
              {currentTheme.name}
            </span>
          </div>
          
          <div className="grid grid-cols-3 gap-3 text-xs">
            <div className="text-center">
              <div
                className="w-full h-6 rounded border border-gray-200 mb-2"
                style={{ backgroundColor: currentTheme.colors.primary }}
              />
              <span className="text-gray-500">主色</span>
            </div>
            <div className="text-center">
              <div
                className="w-full h-6 rounded border border-gray-200 mb-2"
                style={{ backgroundColor: currentTheme.colors.secondary }}
              />
              <span className="text-gray-500">辅色</span>
            </div>
            <div className="text-center">
              <div
                className="w-full h-6 rounded border border-gray-200 mb-2"
                style={{ backgroundColor: currentTheme.colors.accent }}
              />
              <span className="text-gray-500">强调</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StylePanel;