import React, { useMemo, useState, useEffect } from 'react';
import { Eye, Copy, Download } from 'lucide-react';
import { StyleConfig, generateWechatHTML } from '../lib/styles';
import { mediaStorage } from '../lib/mediaStorage';
import { useCopyToClipboard } from '../hooks/useCopyToClipboard';
import { toast } from 'sonner';

interface MediaItem {
  id: string;
  url: string;
  type: 'image' | 'video' | 'audio';
  name: string;
}

interface PreviewPanelProps {
  content: string;
  theme: StyleConfig;
  mediaItems: MediaItem[];
}

const PreviewPanel: React.FC<PreviewPanelProps> = ({ content, theme, mediaItems }) => {
  const { isCopied, copyText } = useCopyToClipboard();
  const [previewHTML, setPreviewHTML] = useState<string>('');
  const [isGenerating, setIsGenerating] = useState(false);

  // 生成预览HTML
  useEffect(() => {
    const generatePreview = async () => {
      if (!content.trim()) {
        setPreviewHTML(`
          <div style="
            padding: 40px 20px;
            text-align: center;
            color: #9ca3af;
            font-size: 14px;
            border: 2px dashed #e5e7eb;
            border-radius: 8px;
            background: #f9fafb;
          ">
            <div style="font-size: 16px; margin-bottom: 8px;">📝</div>
            <div>开始在左侧编辑器输入内容</div>
            <div style="font-size: 12px; margin-top: 4px; color: #6b7280;">
              实时预览将在这里显示
            </div>
          </div>
        `);
        return;
      }

      setIsGenerating(true);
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
        
        const html = await generateWechatHTML(content, theme, mediaItems, getBase64Image);
        setPreviewHTML(html);
      } catch (error) {
        console.error('生成预览HTML失败:', error);
        // 降级方案：不使用base64
        const html = await generateWechatHTML(content, theme, mediaItems);
        setPreviewHTML(html);
      } finally {
        setIsGenerating(false);
      }
    };

    generatePreview();
  }, [content, theme, mediaItems]);

  // 复制预览内容
  const handleCopyPreview = async () => {
    if (!content.trim()) {
      toast.error('没有内容可复制');
      return;
    }

    const success = await copyText(previewHTML);
    if (success) {
      toast.success('预览内容已复制到剪贴板');
    } else {
      toast.error('复制失败，请重试');
    }
  };

  // 导出HTML文件
  const handleExportHTML = () => {
    if (!content.trim()) {
      toast.error('没有内容可导出');
      return;
    }

    const blob = new Blob([previewHTML], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `公众号文章_${new Date().toISOString().slice(0, 10)}.html`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    
    toast.success('HTML文件已导出');
  };

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200">
      {/* 预览面板标题 */}
      <div className="border-b border-gray-200 p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Eye className="w-5 h-5 text-gray-600" />
            <h3 className="font-medium text-gray-900">实时预览</h3>
          </div>
          
          <div className="flex items-center space-x-2">
            <button
              onClick={handleCopyPreview}
              disabled={!content.trim()}
              className={`p-2 rounded-md transition-colors ${
                !content.trim()
                  ? 'text-gray-400 cursor-not-allowed'
                  : isCopied
                  ? 'text-green-600 bg-green-50'
                  : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
              }`}
              title="复制预览内容"
            >
              <Copy className="w-4 h-4" />
            </button>
            
            <button
              onClick={handleExportHTML}
              disabled={!content.trim()}
              className={`p-2 rounded-md transition-colors ${
                !content.trim()
                  ? 'text-gray-400 cursor-not-allowed'
                  : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
              }`}
              title="导出HTML文件"
            >
              <Download className="w-4 h-4" />
            </button>
          </div>
        </div>
        
        <p className="text-sm text-gray-500 mt-1">
          模拟微信公众号显示效果，所见即所得
        </p>
      </div>

      {/* 预览内容区域 */}
      <div className="p-4">
        <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
          {/* 微信公众号模拟头部 */}
          <div className="bg-gray-50 border-b border-gray-200 p-3">
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-green-500 rounded-full flex items-center justify-center">
                <span className="text-white text-xs font-bold">微</span>
              </div>
              <div>
                <div className="text-sm font-medium text-gray-900">公众号名称</div>
                <div className="text-xs text-gray-500">刚刚</div>
              </div>
            </div>
          </div>

          {/* 预览内容 */}
          <div 
            className="preview-content p-4 min-h-[400px] overflow-auto"
            style={{
              backgroundColor: '#ffffff',
              fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
              lineHeight: '1.6',
              wordBreak: 'break-word'
            } as React.CSSProperties}
            dangerouslySetInnerHTML={{ __html: previewHTML }}
          />
          


          {/* 微信公众号模拟底部 */}
          <div className="bg-gray-50 border-t border-gray-200 p-3">
            <div className="flex items-center justify-between text-xs text-gray-500">
              <span>阅读 999+</span>
              <div className="flex items-center space-x-4">
                <span>👍 点赞</span>
                <span>💬 留言</span>
                <span>📤 分享</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 预览统计信息 */}
      <div className="border-t border-gray-100 p-4 bg-gray-50 rounded-b-lg">
        <div className="grid grid-cols-4 gap-3 text-center text-sm">
          <div>
            <div className="font-medium text-gray-900">
              {content.replace(/<[^>]*>/g, '').length}
            </div>
            <div className="text-gray-500 text-xs">字符数</div>
          </div>
          <div>
            <div className="font-medium text-gray-900">
              {mediaItems.filter(item => item.type === 'image').length}
            </div>
            <div className="text-gray-500 text-xs">图片数</div>
          </div>
          <div>
            <div className="font-medium text-gray-900">
              {(content.match(/image-layout-(single|double|triple)/g) || []).length}
            </div>
            <div className="text-gray-500 text-xs">图片排版</div>
          </div>
          <div>
            <div className="font-medium" style={{ color: theme.colors.primary }}>
              {theme.name}
            </div>
            <div className="text-gray-500 text-xs">当前主题</div>
          </div>
        </div>
        
        {/* 排版统计详情 */}
        {content.includes('image-layout-') && (
          <div className="mt-3 pt-3 border-t border-gray-200">
            <div className="text-xs text-gray-600 text-center">
              <span className="inline-flex items-center space-x-4">
                {content.includes('image-layout-single') && (
                  <span>📷 单图: {(content.match(/image-layout-single/g) || []).length}</span>
                )}
                {content.includes('image-layout-double') && (
                  <span>🖼️ 双图: {(content.match(/image-layout-double/g) || []).length}</span>
                )}
                {content.includes('image-layout-triple') && (
                  <span>🎨 三图: {(content.match(/image-layout-triple/g) || []).length}</span>
                )}
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default PreviewPanel;