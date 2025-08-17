import React, { useState, useCallback } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'sonner';
import { useTheme } from './hooks/useTheme';
import { useCopyToClipboard } from './hooks/useCopyToClipboard';
import { generateWechatHTML } from './lib/styles';
import { mediaStorage } from './lib/mediaStorage';
import ErrorBoundary from './components/ErrorBoundary';
import TextEditor from './components/TextEditor';
import StylePanel from './components/StylePanel';
import PreviewPanel from './components/PreviewPanel';
import MediaUpload from './components/MediaUpload';
import { ImageLayoutType, generateImageLayoutHTML } from './components/ImageLayout';
import { toast } from 'sonner';

interface MediaItem {
  id: string;
  url: string;
  type: 'image' | 'video' | 'audio';
  name: string;
}

function App() {
  const { currentTheme, setTheme, availableThemes, themeId } = useTheme();
  const { isCopied, copyText } = useCopyToClipboard();
  
  const [content, setContent] = useState<string>('');
  const [mediaItems, setMediaItems] = useState<MediaItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [insertImageData, setInsertImageData] = useState<MediaItem | null>(null);
  const [showImageSelector, setShowImageSelector] = useState(false);

  // 处理内容变化
  const handleContentChange = useCallback((newContent: string) => {
    setContent(newContent);
  }, []);

  // 处理媒体上传
  const handleMediaUpload = useCallback((media: MediaItem) => {
    setMediaItems(prev => [...prev, media]);
    toast.success('媒体文件上传成功');
  }, []);

  // 处理媒体删除
  const handleMediaDelete = useCallback((mediaId: string) => {
    setMediaItems(prev => prev.filter(item => item.id !== mediaId));
    toast.success('媒体文件已删除');
  }, []);

  // 处理图片插入到编辑器（通过TextEditor的光标位置）
  const handleInsertImage = useCallback((media: MediaItem) => {
    setInsertImageData(media);
    // 清除插入数据，避免重复插入
    setTimeout(() => setInsertImageData(null), 100);
  }, []);

  // 处理图片布局插入
  const handleInsertImageLayout = useCallback((layoutType: ImageLayoutType, images: MediaItem[]) => {
    const layoutHTML = generateImageLayoutHTML(layoutType, images);
    setContent(prev => prev + layoutHTML);
  }, []);

  // 处理编辑器请求插入图片
  const handleInsertImageRequest = useCallback(() => {
    if (mediaItems.length === 0) {
      toast.error('请先上传图片文件');
      return;
    }
    setShowImageSelector(true);
  }, [mediaItems.length]);

  // 关闭图片选择器
  const handleCloseImageSelector = useCallback(() => {
    setShowImageSelector(false);
  }, []);

  // 一键复制功能 - 使用富文本格式而不是HTML源码
  const handleCopyToClipboard = useCallback(async () => {
    if (!content.trim()) {
      toast.error('请先输入内容');
      return;
    }

    setIsLoading(true);
    try {
      // 使用base64格式的图片以支持微信公众号
      const getBase64Image = async (id: string) => {
        try {
          return await mediaStorage.getFileAsBase64(id);
        } catch (error) {
          console.error('获取图片base64失败:', error);
          return null;
        }
      };
      
      console.log('🚀 开始生成微信兼容HTML...');
      console.log('📝 原始内容长度:', content.length);
      console.log('🖼️ 媒体文件数量:', mediaItems.length);
      
      const wechatHTML = await generateWechatHTML(content, currentTheme, mediaItems, getBase64Image);
      
      console.log('✅ HTML生成完成，长度:', wechatHTML.length);
      console.log('🔍 生成的HTML预览:', wechatHTML.substring(0, 500) + '...');
      
      // 创建临时DOM元素来渲染HTML
      const tempDiv = document.createElement('div');
      tempDiv.innerHTML = wechatHTML;
      tempDiv.style.position = 'absolute';
      tempDiv.style.left = '-9999px';
      tempDiv.style.top = '-9999px';
      tempDiv.style.width = '600px'; // 设置合适的宽度
      tempDiv.style.fontFamily = '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif';
      tempDiv.style.fontSize = '16px';
      tempDiv.style.lineHeight = '1.6';
      tempDiv.style.color = '#333';
      document.body.appendChild(tempDiv);
      
      // 选择渲染后的内容
      const range = document.createRange();
      range.selectNodeContents(tempDiv);
      const selection = window.getSelection();
      selection?.removeAllRanges();
      selection?.addRange(range);
      
      let success = false;
      try {
        // 尝试使用execCommand复制富文本
        success = document.execCommand('copy');
      } catch (err) {
        console.error('execCommand复制失败:', err);
      }
      
      // 清理
      selection?.removeAllRanges();
      document.body.removeChild(tempDiv);
      
      if (success) {
        const hasImages = mediaItems.some(item => item.type === 'image');
        const message = hasImages 
          ? '✅ 富文本内容已复制！图片已转换为base64格式，可直接在微信公众号编辑器中粘贴（Ctrl+V）'
          : '✅ 富文本内容已复制！请在微信公众号编辑器中粘贴（Ctrl+V）';
        toast.success(message, {
          duration: 5000
        });
      } else {
        // 降级到HTML文本复制
        const textSuccess = await copyText(wechatHTML);
        if (textSuccess) {
          toast.success('⚠️ HTML代码已复制，请在微信编辑器中切换到源码模式粘贴', {
            duration: 5000
          });
        } else {
          toast.error('复制失败，请重试');
        }
      }
    } catch (error) {
      console.error('复制失败:', error);
      toast.error('复制失败，请重试');
    } finally {
      setIsLoading(false);
    }
  }, [content, currentTheme, mediaItems, copyText]);

  // 清空内容
  const handleClearContent = useCallback(() => {
    setContent('');
    setMediaItems([]);
    toast.success('内容已清空');
  }, []);

  return (
    <ErrorBoundary>
      <div className="min-h-screen bg-gray-50">
        {/* 头部导航 */}
        <header className="bg-white border-b border-gray-200 shadow-sm">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between items-center h-16">
              <div className="flex items-center space-x-4">
                <h1 className="text-xl font-bold text-gray-900">
                  公众号排版助手
                </h1>
                <span className="text-sm text-gray-500">
                  轻量级 · 清新风格 · 即写即看
                </span>
              </div>
              
              <div className="flex items-center space-x-4">
                <button
                  onClick={handleClearContent}
                  className="px-3 py-1.5 text-sm text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-md transition-colors"
                >
                  清空内容
                </button>
                
                <button
                  onClick={handleCopyToClipboard}
                  disabled={isLoading || !content.trim()}
                  className={`px-4 py-2 text-sm font-medium rounded-md transition-all duration-200 ${
                    isCopied
                      ? 'bg-green-500 text-white'
                      : isLoading
                      ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                      : 'bg-blue-500 hover:bg-blue-600 text-white shadow-sm hover:shadow-md'
                  }`}
                >
                  {isLoading ? (
                    <div className="flex items-center space-x-2">
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      <span>处理中...</span>
                    </div>
                  ) : isCopied ? (
                    '已复制 ✓'
                  ) : (
                    '一键复制'
                  )}
                </button>
              </div>
            </div>
          </div>
        </header>

        {/* 主要内容区域 */}
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* 左侧编辑区 */}
            <div className="lg:col-span-4 space-y-8">
              {/* 样式选择面板 */}
              <StylePanel
                currentTheme={currentTheme}
                availableThemes={availableThemes}
                onThemeChange={setTheme}
                selectedThemeId={themeId}
              />
              
              {/* 媒体上传组件 */}
              <MediaUpload
                onMediaUpload={handleMediaUpload}
                mediaItems={mediaItems}
                onMediaDelete={handleMediaDelete}
                onInsertImage={handleInsertImage}
                onInsertImageLayout={handleInsertImageLayout}
                theme={currentTheme}
              />
            </div>

            {/* 中间编辑器 */}
            <div className="lg:col-span-4">
              <TextEditor
                content={content}
                onChange={handleContentChange}
                theme={currentTheme}
                onInsertImageRequest={handleInsertImageRequest}
                insertImageData={insertImageData}
                mediaItems={mediaItems}
              />
              
              {/* 图片选择器弹窗 */}
              {showImageSelector && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                  <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4 max-h-96 overflow-y-auto">
                    <div className="flex justify-between items-center mb-4">
                      <h3 className="text-lg font-medium text-gray-900">选择要插入的图片</h3>
                      <button
                        onClick={handleCloseImageSelector}
                        className="text-gray-400 hover:text-gray-600"
                      >
                        ✕
                      </button>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-3">
                      {mediaItems.filter(item => item.type === 'image').map((media) => (
                        <div
                          key={media.id}
                          className="relative group cursor-pointer"
                          onClick={() => {
                            handleInsertImage(media);
                            handleCloseImageSelector();
                          }}
                        >
                          <div className="aspect-square bg-gray-100 rounded-lg overflow-hidden border border-gray-200">
                            <img
                              src={media.url}
                              alt={media.name}
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                            />
                          </div>
                          <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-40 transition-all duration-200 rounded-lg flex items-center justify-center">
                            <span className="text-white text-sm font-medium opacity-0 group-hover:opacity-100 transition-opacity">
                              点击插入
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                    
                    {mediaItems.filter(item => item.type === 'image').length === 0 && (
                      <div className="text-center py-8 text-gray-500">
                        <p>暂无图片文件</p>
                        <p className="text-sm mt-1">请先在左侧上传图片</p>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* 右侧预览区 */}
            <div className="lg:col-span-4 space-y-6">
              <PreviewPanel
                content={content}
                theme={currentTheme}
                mediaItems={mediaItems}
              />
              
              {/* 功能说明面板 */}
              <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg border border-blue-100 p-4">
                <h3 className="text-base font-semibold text-gray-900 mb-3 text-center">✨ 开始创作你的公众号文章</h3>
                <div className="space-y-3 text-sm">
                  <div className="bg-white rounded-md p-3 shadow-sm">
                    <div className="text-blue-600 font-medium mb-1">📝 文字格式</div>
                    <p className="text-gray-600 text-xs">选中文字后点击工具栏按钮</p>
                  </div>
                  <div className="bg-white rounded-md p-3 shadow-sm">
                    <div className="text-green-600 font-medium mb-1">🎨 标题样式</div>
                    <p className="text-gray-600 text-xs">H1大标题 / H2小标题</p>
                  </div>
                  <div className="bg-white rounded-md p-3 shadow-sm">
                    <div className="text-purple-600 font-medium mb-1">🖼️ 插入图片</div>
                    <p className="text-gray-600 text-xs">先上传图片，再点击插入按钮</p>
                  </div>
                  <div className="bg-white rounded-md p-3 shadow-sm">
                    <div className="text-orange-600 font-medium mb-1">⌨️ 快捷键</div>
                    <p className="text-gray-600 text-xs">Ctrl+B 加粗，Ctrl+I 斜体，Ctrl+1/2 标题</p>
                  </div>
                  <div className="bg-white rounded-md p-3 shadow-sm">
                    <div className="text-indigo-600 font-medium mb-1">🎨 样式主题</div>
                    <p className="text-gray-600 text-xs">快速切换主题配色，一键应用排版样式</p>
                  </div>
                  <div className="bg-white rounded-md p-3 shadow-sm">
                    <div className="text-red-600 font-medium mb-1">📋 一键复制</div>
                    <p className="text-gray-600 text-xs">复制带样式的HTML内容，图片自动转换为base64格式，完美支持微信公众号编辑器</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </main>



        {/* 底部信息 */}
        <footer className="bg-white border-t border-gray-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
            <div className="flex justify-between items-center text-sm text-gray-500">
              <div>
                <span>当前主题：</span>
                <span className="font-medium" style={{ color: currentTheme.colors.primary }}>
                  {currentTheme.name}
                </span>
              </div>
              <div className="flex items-center space-x-4">
                <span>字数统计：{content.replace(/<[^>]*>/g, '').length}</span>
                <span>媒体文件：{mediaItems.length}</span>
              </div>
            </div>
          </div>
        </footer>

        {/* Toast 通知 */}
        <Toaster 
          position="top-right"
          toastOptions={{
            duration: 3000,
            style: {
              background: 'white',
              color: '#374151',
              border: '1px solid #e5e7eb',
              borderRadius: '8px',
              boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)'
            }
          }}
        />
      </div>
    </ErrorBoundary>
  );
}

export default App;