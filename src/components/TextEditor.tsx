import React, { useRef, useCallback, useEffect, useState } from 'react';
import { Bold, Italic, Type, Heading1, Heading2, Image, List, Quote, FileImage, X } from 'lucide-react';
import { toast } from 'sonner';
import { StyleConfig } from '../lib/styles';
import { debounce } from '../lib/utils';

interface MediaItem {
  id: string;
  url: string;
  type: 'image' | 'video' | 'audio';
  name: string;
}

interface TextEditorProps {
  content: string;
  onChange: (content: string) => void;
  theme: StyleConfig;
  onInsertImageRequest?: () => void;
  insertImageData?: MediaItem | null;
  mediaItems?: MediaItem[];
}

const TextEditor: React.FC<TextEditorProps> = ({ 
  content, 
  onChange, 
  theme, 
  onInsertImageRequest,
  insertImageData,
  mediaItems = []
}) => {
  const editorRef = useRef<HTMLDivElement>(null);
  const isUpdatingRef = useRef(false);
  const [cursorPosition, setCursorPosition] = useState<Range | null>(null);
  const [showImageStyleModal, setShowImageStyleModal] = useState(false);
  const [selectedImages, setSelectedImages] = useState<MediaItem[]>([]);
  const [selectedLayoutStyle, setSelectedLayoutStyle] = useState<'single' | 'double' | 'triple'>('single');

  // 防抖处理内容变化
  const debouncedOnChange = useCallback(
    debounce((newContent: string) => {
      if (!isUpdatingRef.current) {
        onChange(newContent);
      }
    }, 300),
    [onChange]
  );

  // 处理编辑器内容变化
  const handleInput = useCallback(() => {
    if (editorRef.current && !isUpdatingRef.current) {
      const newContent = editorRef.current.innerHTML;
      debouncedOnChange(newContent);
    }
  }, [debouncedOnChange]);

  // 执行格式化命令
  const execCommand = useCallback((command: string, value?: string) => {
    document.execCommand(command, false, value);
    editorRef.current?.focus();
    handleInput();
  }, [handleInput]);

  // 插入H1标题
  const insertH1 = useCallback(() => {
    const selection = window.getSelection();
    if (selection && selection.rangeCount > 0) {
      const range = selection.getRangeAt(0);
      const h1 = document.createElement('h1');
      h1.textContent = selection.toString() || '一级标题';
      h1.style.cssText = `
        color: ${theme.h1.color};
        font-size: ${theme.h1.fontSize};
        font-weight: ${theme.h1.fontWeight};
        margin: ${theme.h1.margin};
        padding: ${theme.h1.padding};
        background-color: ${theme.h1.backgroundColor};
        text-align: ${theme.h1.textAlign};
        border-radius: ${theme.h1.borderRadius};
        box-shadow: ${theme.h1.boxShadow};
      `;
      
      range.deleteContents();
      range.insertNode(h1);
      
      // 移动光标到标题后
      range.setStartAfter(h1);
      range.collapse(true);
      selection.removeAllRanges();
      selection.addRange(range);
    }
    handleInput();
  }, [theme.h1, handleInput]);

  // 插入H2标题
  const insertH2 = useCallback(() => {
    const selection = window.getSelection();
    if (selection && selection.rangeCount > 0) {
      const range = selection.getRangeAt(0);
      const h2 = document.createElement('h2');
      h2.textContent = selection.toString() || '二级标题';
      h2.style.cssText = `
        color: ${theme.h2.color};
        font-size: ${theme.h2.fontSize};
        font-weight: ${theme.h2.fontWeight};
        margin: ${theme.h2.margin};
        padding: ${theme.h2.padding};
        border-left: ${theme.h2.borderLeft};
        background: ${theme.h2.backgroundColor};
        padding-left: ${theme.h2.paddingLeft};
        padding-top: ${theme.h2.paddingTop};
        padding-bottom: ${theme.h2.paddingBottom};
      `;
      
      range.deleteContents();
      range.insertNode(h2);
      
      // 移动光标到标题后
      range.setStartAfter(h2);
      range.collapse(true);
      selection.removeAllRanges();
      selection.addRange(range);
    }
    handleInput();
  }, [theme.h2, handleInput]);

  // 保存光标位置
  const saveCursorPosition = useCallback(() => {
    const selection = window.getSelection();
    if (selection && selection.rangeCount > 0) {
      setCursorPosition(selection.getRangeAt(0).cloneRange());
    }
  }, []);

  // 在光标位置插入图片
  const insertImageAtCursor = useCallback((media: MediaItem) => {
    const selection = window.getSelection();
    let range: Range;
    
    if (cursorPosition) {
      // 使用保存的光标位置
      range = cursorPosition;
      selection?.removeAllRanges();
      selection?.addRange(range);
    } else if (selection && selection.rangeCount > 0) {
      // 使用当前光标位置
      range = selection.getRangeAt(0);
    } else {
      // 如果没有光标位置，插入到编辑器末尾
      if (editorRef.current) {
        range = document.createRange();
        range.selectNodeContents(editorRef.current);
        range.collapse(false);
        selection?.removeAllRanges();
        selection?.addRange(range);
      } else {
        return;
      }
    }

    // 创建图片元素
    const img = document.createElement('img');
    img.src = media.url;
    img.alt = media.name;
    img.style.cssText = `
      max-width: 100%;
      height: auto;
      margin: 16px 0;
      border-radius: 8px;
      box-shadow: 0 2px 8px rgba(0,0,0,0.1);
      display: block;
    `;
    img.setAttribute('data-media-id', media.id);
    
    // 插入图片
    range.deleteContents();
    range.insertNode(img);
    
    // 在图片后添加换行
    const br = document.createElement('br');
    range.setStartAfter(img);
    range.insertNode(br);
    
    // 移动光标到图片后
    range.setStartAfter(br);
    range.collapse(true);
    selection?.removeAllRanges();
    selection?.addRange(range);
    
    // 清除保存的光标位置
    setCursorPosition(null);
    
    handleInput();
  }, [cursorPosition, handleInput]);

  // 插入图片占位符
  const insertImagePlaceholder = useCallback(() => {
    const imageHtml = `
      <div class="image-placeholder" style="
        margin: 16px 0;
        padding: 40px;
        border: 2px dashed #e5e7eb;
        border-radius: 8px;
        text-align: center;
        color: #9ca3af;
        background: #f9fafb;
      ">
        <div style="font-size: 14px;">📷 图片占位符</div>
        <div style="font-size: 12px; margin-top: 4px;">请在左侧媒体面板上传图片</div>
      </div>
    `;
    
    execCommand('insertHTML', imageHtml);
  }, [execCommand]);

  // 请求插入图片 - 显示样式选择弹窗
  const requestInsertImage = useCallback(() => {
    saveCursorPosition();
    setShowImageStyleModal(true);
  }, [saveCursorPosition]);

  // 处理图片选择
  const handleImageSelect = useCallback((media: MediaItem) => {
    setSelectedImages(prev => {
      const isSelected = prev.some(img => img.id === media.id);
      if (isSelected) {
        return prev.filter(img => img.id !== media.id);
      } else {
        // 最多选择3个图片
        if (prev.length >= 3) {
          return [...prev.slice(1), media]; // 移除第一张，添加新的
        }
        return [...prev, media];
      }
    });
  }, []);

  // 处理样式选择
  const handleStyleSelect = useCallback((style: 'single' | 'double' | 'triple') => {
    setSelectedLayoutStyle(style);
    // 根据新样式调整选中的图片数量
    const maxImages = style === 'single' ? 1 : style === 'double' ? 2 : 3;
    setSelectedImages(prev => prev.slice(0, maxImages));
  }, []);

  // 插入指定样式的图片
  const insertImageWithStyle = useCallback(() => {
    if (selectedImages.length === 0) {
      toast.error('请先选择图片');
      return;
    }

    const selection = window.getSelection();
    let range: Range;
    
    if (cursorPosition) {
      range = cursorPosition;
      selection?.removeAllRanges();
      selection?.addRange(range);
    } else if (selection && selection.rangeCount > 0) {
      range = selection.getRangeAt(0);
    } else {
      if (editorRef.current) {
        range = document.createRange();
        range.selectNodeContents(editorRef.current);
        range.collapse(false);
        selection?.removeAllRanges();
        selection?.addRange(range);
      } else {
        return;
      }
    }

    let imageHtml = '';
    
    const baseImageStyle = 'width: 100%; height: auto; border-radius: 8px; box-shadow: 0 2px 8px rgba(0,0,0,0.1);';
    
    switch (selectedLayoutStyle) {
      case 'single':
        if (selectedImages.length >= 1) {
          const img = selectedImages[0];
          // 单图布局：使用div align="center"居中显示
          imageHtml = `<div align="center" style="margin: 20px 0;"><img src="${img.url}" alt="${img.name}" data-media-id="${img.id}" style="${baseImageStyle}" /></div>`;
        }
        break;
      case 'double':
        if (selectedImages.length >= 2) {
          const img1 = selectedImages[0];
          const img2 = selectedImages[1];
          // 双图布局：使用HTML表格实现水平排列
          imageHtml = `<table align="center" style="margin: 20px 0; width: 100%; max-width: 600px; border-collapse: collapse;"><tr><td style="width: 50%; padding: 0 4px; vertical-align: top;"><img src="${img1.url}" alt="${img1.name}" data-media-id="${img1.id}" style="${baseImageStyle}" /></td><td style="width: 50%; padding: 0 4px; vertical-align: top;"><img src="${img2.url}" alt="${img2.name}" data-media-id="${img2.id}" style="${baseImageStyle}" /></td></tr></table>`;
        }
        break;
      case 'triple':
        if (selectedImages.length >= 3) {
          const img1 = selectedImages[0];
          const img2 = selectedImages[1];
          const img3 = selectedImages[2];
          // 三图布局：使用HTML表格实现水平排列
          imageHtml = `<table align="center" style="margin: 20px 0; width: 100%; max-width: 600px; border-collapse: collapse;"><tr><td style="width: 33.33%; padding: 0 4px; vertical-align: top;"><img src="${img1.url}" alt="${img1.name}" data-media-id="${img1.id}" style="${baseImageStyle}" /></td><td style="width: 33.33%; padding: 0 4px; vertical-align: top;"><img src="${img2.url}" alt="${img2.name}" data-media-id="${img2.id}" style="${baseImageStyle}" /></td><td style="width: 33.33%; padding: 0 4px; vertical-align: top;"><img src="${img3.url}" alt="${img3.name}" data-media-id="${img3.id}" style="${baseImageStyle}" /></td></tr></table>`;
        }
        break;
    }
    
    range.deleteContents();
    const tempDiv = document.createElement('div');
    tempDiv.innerHTML = imageHtml;
    const fragment = document.createDocumentFragment();
    while (tempDiv.firstChild) {
      fragment.appendChild(tempDiv.firstChild);
    }
    range.insertNode(fragment);
    
    // 在插入内容后添加换行
    const br = document.createElement('br');
    range.collapse(false);
    range.insertNode(br);
    
    // 移动光标到插入内容后
    range.setStartAfter(br);
    range.collapse(true);
    selection?.removeAllRanges();
    selection?.addRange(range);
    
    // 关闭弹窗并重置状态
    setShowImageStyleModal(false);
    setSelectedImages([]);
    setCursorPosition(null);
    
    // 显示成功提示
    const layoutNames = { single: '单图', double: '一行2图', triple: '一行3图' };
    toast.success(`已插入${layoutNames[selectedLayoutStyle]}排版`);
    
    handleInput();
  }, [cursorPosition, theme.colors.primary, handleInput, selectedLayoutStyle, selectedImages]);

  // 同步外部内容到编辑器
  useEffect(() => {
    if (editorRef.current && editorRef.current.innerHTML !== content) {
      isUpdatingRef.current = true;
      editorRef.current.innerHTML = content;
      isUpdatingRef.current = false;
    }
  }, [content]);

  // 处理粘贴事件，清理格式
  const handlePaste = useCallback((e: React.ClipboardEvent) => {
    e.preventDefault();
    const text = e.clipboardData.getData('text/plain');
    execCommand('insertText', text);
  }, [execCommand]);

  // 处理键盘快捷键
  const handleKeyDown = useCallback((e: React.KeyboardEvent) => {
    if (e.ctrlKey || e.metaKey) {
      switch (e.key) {
        case 'b':
          e.preventDefault();
          execCommand('bold');
          break;
        case 'i':
          e.preventDefault();
          execCommand('italic');
          break;
        case '1':
          e.preventDefault();
          insertH1();
          break;
        case '2':
          e.preventDefault();
          insertH2();
          break;
        case 'g':
          e.preventDefault();
          requestInsertImage();
          break;
      }
    }
  }, [execCommand, insertH1, insertH2, requestInsertImage]);

  // 处理图片插入数据变化
  useEffect(() => {
    if (insertImageData) {
      insertImageAtCursor(insertImageData);
    }
  }, [insertImageData, insertImageAtCursor]);

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200">
      {/* 工具栏 */}
      <div className="border-b border-gray-200 p-3">
        <div className="flex items-center space-x-2">
          <button
            onClick={() => execCommand('bold')}
            className="p-2 hover:bg-gray-100 rounded-md transition-colors"
            title="加粗 (Ctrl+B)"
          >
            <Bold className="w-4 h-4" />
          </button>
          
          <button
            onClick={() => execCommand('italic')}
            className="p-2 hover:bg-gray-100 rounded-md transition-colors"
            title="斜体 (Ctrl+I)"
          >
            <Italic className="w-4 h-4" />
          </button>
          
          <div className="w-px h-6 bg-gray-300 mx-1" />
          
          <button
            onClick={insertH1}
            className="p-2 hover:bg-gray-100 rounded-md transition-colors border-2 border-transparent hover:border-blue-200"
            title="一级标题 (Ctrl+1)"
          >
            <Heading1 className="w-4 h-4" />
          </button>
          
          <button
            onClick={insertH2}
            className="p-2 hover:bg-gray-100 rounded-md transition-colors border-2 border-transparent hover:border-blue-200"
            title="二级标题 (Ctrl+2)"
          >
            <Heading2 className="w-4 h-4" />
          </button>
          
          <button
            onClick={requestInsertImage}
            className="p-2 hover:bg-gray-100 rounded-md transition-colors bg-blue-50 border border-blue-200"
            title="在此处插入图片 (Ctrl+G)"
          >
            <Image className="w-4 h-4 text-blue-600" />
          </button>
          
          <button
            onClick={insertImagePlaceholder}
            className="p-2 hover:bg-gray-100 rounded-md transition-colors"
            title="插入图片占位符"
          >
            <FileImage className="w-4 h-4" />
          </button>
          
          <div className="w-px h-6 bg-gray-300 mx-1" />
          
          <button
            onClick={() => execCommand('insertUnorderedList')}
            className="p-2 hover:bg-gray-100 rounded-md transition-colors"
            title="无序列表"
          >
            <List className="w-4 h-4" />
          </button>
          
          <button
            onClick={() => execCommand('formatBlock', 'blockquote')}
            className="p-2 hover:bg-gray-100 rounded-md transition-colors"
            title="引用"
          >
            <Quote className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* 编辑区域 */}
      <div className="p-4">
        <div
          ref={editorRef}
          contentEditable
          onInput={handleInput}
          onPaste={handlePaste}
          onKeyDown={handleKeyDown}
          className="min-h-[400px] outline-none prose prose-sm max-w-none"
          style={{
            lineHeight: '1.6',
            color: theme.paragraph.color,
            fontSize: theme.paragraph.fontSize
          }}
          suppressContentEditableWarning
        />
        
        {/* 占位符文本 */}
        {!content && (
          <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
            <div className="text-gray-400 text-center">
              <div className="text-lg mb-2">✨</div>
              <div className="text-sm">在此开始创作你的公众号文章</div>
            </div>
          </div>
        )}
      </div>

      {/* 底部提示 */}
      <div className="border-t border-gray-100 px-4 py-2 bg-gray-50 rounded-b-lg">
        <div className="flex justify-between items-center text-xs text-gray-500">
          <div className="flex items-center space-x-4">
            <span>当前主题：<span className="font-medium" style={{color: theme.colors.primary}}>{theme.name}</span></span>
            <span>字数：{content.replace(/<[^>]*>/g, '').length}</span>
          </div>
          <div className="text-xs text-gray-400">
            💡 提示：选中文字后使用工具栏格式化
          </div>
        </div>
      </div>

      {/* 图片样式选择弹窗 */}
      {showImageStyleModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full mx-4 max-h-[90vh] overflow-y-auto">
            {/* 弹窗头部 */}
            <div className="flex items-center justify-between p-6 border-b border-gray-200">
              <h3 className="text-lg font-semibold text-gray-900">选择图片和排版样式</h3>
              <button
                onClick={() => {
                  setShowImageStyleModal(false);
                  setSelectedImages([]);
                  setSelectedLayoutStyle('single');
                }}
                className="p-2 hover:bg-gray-100 rounded-md transition-colors"
              >
                <X className="w-5 h-5 text-gray-500" />
              </button>
            </div>

            {/* 弹窗内容 */}
            <div className="p-6">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* 左侧：图片选择区域 */}
                <div>
                  <h4 className="text-md font-semibold text-gray-900 mb-4">1. 选择图片</h4>
                  {mediaItems.length === 0 ? (
                    <div className="text-center py-8 text-gray-500">
                      <FileImage className="w-12 h-12 mx-auto mb-2 opacity-50" />
                      <p className="text-sm">暂无已上传的图片</p>
                      <p className="text-xs mt-1">请先在左侧媒体面板上传图片</p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-3 gap-2 max-h-60 overflow-y-auto">
                      {mediaItems.filter(item => item.type === 'image').map((media) => {
                        const isSelected = selectedImages.some(img => img.id === media.id);
                        const canSelect = isSelected || selectedImages.length < 3;
                        
                        return (
                          <div
                            key={media.id}
                            className={`relative cursor-pointer rounded-lg overflow-hidden border-2 transition-all ${
                              isSelected 
                                ? 'border-blue-500 ring-2 ring-blue-200' 
                                : canSelect 
                                  ? 'border-gray-200 hover:border-gray-300' 
                                  : 'border-gray-100 opacity-50 cursor-not-allowed'
                            }`}
                            onClick={() => canSelect && handleImageSelect(media)}
                          >
                            <img
                              src={media.url}
                              alt={media.name}
                              className="w-full h-20 object-cover"
                            />
                            {isSelected && (
                              <div className="absolute top-1 right-1 bg-blue-500 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs font-bold">
                                {selectedImages.findIndex(img => img.id === media.id) + 1}
                              </div>
                            )}
                            <div className="absolute bottom-0 left-0 right-0 bg-black bg-opacity-50 text-white text-xs p-1 truncate">
                              {media.name}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                  <div className="mt-3 text-xs text-gray-500">
                    已选择 {selectedImages.length} 张图片 (最多3张)
                  </div>
                </div>

                {/* 右侧：样式选择区域 */}
                <div>
                  <h4 className="text-md font-semibold text-gray-900 mb-4">2. 选择排版样式</h4>
                  <div className="space-y-3">
                    {/* 单图样式 */}
                    {selectedImages.length >= 1 && (
                      <div 
                        className={`border-2 rounded-lg p-3 cursor-pointer transition-all ${
                          selectedLayoutStyle === 'single' 
                            ? 'border-blue-500 bg-blue-50' 
                            : 'border-gray-200 hover:border-gray-300'
                        }`}
                        onClick={() => handleStyleSelect('single')}
                      >
                        <div className="flex items-center justify-between mb-2">
                          <span className="font-medium text-sm">单图样式</span>
                          {selectedLayoutStyle === 'single' && (
                            <div className="w-4 h-4 bg-blue-500 rounded-full flex items-center justify-center">
                              <div className="w-2 h-2 bg-white rounded-full"></div>
                            </div>
                          )}
                        </div>
                        <div className="bg-gray-50 rounded p-2 text-center">
                          {selectedImages[0] ? (
                            <img 
                              src={selectedImages[0].url} 
                              alt={selectedImages[0].name}
                              className="w-16 h-12 object-cover rounded border mx-auto"
                            />
                          ) : (
                            <div 
                              className="inline-block border-2 border-dashed rounded p-2"
                              style={{
                                borderColor: theme.colors.primary,
                                backgroundColor: `${theme.colors.primary}10`,
                                color: theme.colors.primary
                              }}
                            >
                              <div className="text-lg">📷</div>
                            </div>
                          )}
                          <div className="text-xs text-gray-500 mt-1">适合重点展示</div>
                        </div>
                      </div>
                    )}

                    {/* 一行2图样式 */}
                    {selectedImages.length >= 2 && (
                      <div 
                        className={`border-2 rounded-lg p-3 cursor-pointer transition-all ${
                          selectedLayoutStyle === 'double' 
                            ? 'border-blue-500 bg-blue-50' 
                            : 'border-gray-200 hover:border-gray-300'
                        }`}
                        onClick={() => handleStyleSelect('double')}
                      >
                        <div className="flex items-center justify-between mb-2">
                          <span className="font-medium text-sm">一行2图</span>
                          {selectedLayoutStyle === 'double' && (
                            <div className="w-4 h-4 bg-blue-500 rounded-full flex items-center justify-center">
                              <div className="w-2 h-2 bg-white rounded-full"></div>
                            </div>
                          )}
                        </div>
                        <div className="bg-gray-50 rounded p-2">
                          <div className="flex gap-1 justify-center">
                            {selectedImages.slice(0, 2).map((img, index) => (
                              <img 
                                key={img.id}
                                src={img.url} 
                                alt={img.name}
                                className="flex-1 w-12 h-8 object-cover rounded border"
                              />
                            ))}
                          </div>
                          <div className="text-xs text-gray-500 mt-1 text-center">适合对比展示</div>
                        </div>
                      </div>
                    )}

                    {/* 一行3图样式 */}
                    {selectedImages.length >= 3 && (
                      <div 
                        className={`border-2 rounded-lg p-3 cursor-pointer transition-all ${
                          selectedLayoutStyle === 'triple' 
                            ? 'border-blue-500 bg-blue-50' 
                            : 'border-gray-200 hover:border-gray-300'
                        }`}
                        onClick={() => handleStyleSelect('triple')}
                      >
                        <div className="flex items-center justify-between mb-2">
                          <span className="font-medium text-sm">一行3图</span>
                          {selectedLayoutStyle === 'triple' && (
                            <div className="w-4 h-4 bg-blue-500 rounded-full flex items-center justify-center">
                              <div className="w-2 h-2 bg-white rounded-full"></div>
                            </div>
                          )}
                        </div>
                        <div className="bg-gray-50 rounded p-2">
                          <div className="flex gap-1 justify-center">
                            {selectedImages.slice(0, 3).map((img, index) => (
                              <img 
                                key={img.id}
                                src={img.url} 
                                alt={img.name}
                                className="flex-1 w-8 h-6 object-cover rounded border"
                              />
                            ))}
                          </div>
                          <div className="text-xs text-gray-500 mt-1 text-center">适合多图展示</div>
                        </div>
                      </div>
                    )}

                    {/* 当没有选择图片时的提示 */}
                    {selectedImages.length === 0 && (
                      <div className="text-center py-8 text-gray-500">
                        <div className="text-4xl mb-2">📷</div>
                        <div className="text-sm">请先选择图片</div>
                        <div className="text-xs mt-1">选择图片后将显示可用的排版样式</div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* 弹窗底部 */}
            <div className="border-t border-gray-200 px-6 py-4 bg-gray-50 rounded-b-lg">
              <div className="flex items-center justify-between">
                <div className="text-xs text-gray-500">
                  💡 先选择图片，再选择排版样式，最后点击插入按钮
                </div>
                <button
                  onClick={insertImageWithStyle}
                  disabled={selectedImages.length === 0}
                  className={`px-6 py-2 rounded-md font-medium text-sm transition-colors ${
                    selectedImages.length === 0
                      ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                      : 'bg-blue-600 text-white hover:bg-blue-700'
                  }`}
                >
                  插入图片
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default TextEditor;