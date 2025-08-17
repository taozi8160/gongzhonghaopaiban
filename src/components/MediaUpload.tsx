import React, { useCallback, useState, useRef } from 'react';
import { Upload, Image, X, FileImage, AlertCircle, Plus, Grid, ArrowUp, ArrowDown, Layout } from 'lucide-react';
import { toast } from 'sonner';
import { isImageFile, formatFileSize, compressImage, generateThumbnail } from '../lib/utils';
import { mediaStorage } from '../lib/mediaStorage';
import ImageLayout, { ImageLayoutType, generateImageLayoutHTML } from './ImageLayout';
import { StyleConfig } from '../lib/styles';

interface MediaItem {
  id: string;
  url: string;
  type: 'image' | 'video' | 'audio';
  name: string;
}

interface MediaUploadProps {
  onMediaUpload: (media: MediaItem) => void;
  mediaItems: MediaItem[];
  onMediaDelete: (mediaId: string) => void;
  onInsertImage?: (media: MediaItem) => void;
  onInsertImageLayout?: (layoutType: ImageLayoutType, images: MediaItem[]) => void;
  theme: StyleConfig;
}

const MediaUpload: React.FC<MediaUploadProps> = ({
  onMediaUpload,
  mediaItems,
  onMediaDelete,
  onInsertImage,
  onInsertImageLayout,
  theme
}) => {
  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [selectedImages, setSelectedImages] = useState<string[]>([]);
  const [activeTab, setActiveTab] = useState<'upload' | 'layout'>('upload');
  const [showLayoutModal, setShowLayoutModal] = useState(false);
  const [selectedImageForLayout, setSelectedImageForLayout] = useState<MediaItem | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // 处理文件上传
  const handleFileUpload = useCallback(async (files: FileList) => {
    setIsUploading(true);
    
    try {
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        
        // 检查文件类型
        if (!isImageFile(file)) {
          toast.error(`${file.name} 不是支持的图片格式`);
          continue;
        }
        
        // 检查文件大小（限制10MB）
        if (file.size > 10 * 1024 * 1024) {
          toast.error(`${file.name} 文件过大，请选择小于10MB的图片`);
          continue;
        }
        
        try {
          // 压缩图片
          const compressedFile = await compressImage(file, 800, 0.8);
          
          // 生成缩略图
          const thumbnail = await generateThumbnail(compressedFile, 150);
          
          // 保存到IndexedDB
          const savedMedia = await mediaStorage.saveFile(compressedFile, thumbnail);
          
          // 创建媒体项
          const mediaItem: MediaItem = {
            id: savedMedia.id,
            url: savedMedia.url,
            type: 'image',
            name: savedMedia.name
          };
          
          onMediaUpload(mediaItem);
          
        } catch (error) {
          console.error('处理文件失败:', error);
          toast.error(`处理 ${file.name} 失败`);
        }
      }
    } finally {
      setIsUploading(false);
    }
  }, [onMediaUpload]);

  // 处理拖拽上传
  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    
    const files = e.dataTransfer.files;
    if (files.length > 0) {
      handleFileUpload(files);
    }
  }, [handleFileUpload]);

  // 处理点击上传
  const handleClickUpload = useCallback(() => {
    fileInputRef.current?.click();
  }, []);

  const handleFileInputChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      handleFileUpload(files);
    }
    // 清空input值，允许重复选择同一文件
    e.target.value = '';
  }, [handleFileUpload]);

  // 删除媒体文件
  const handleDeleteMedia = useCallback(async (mediaId: string) => {
    try {
      await mediaStorage.deleteFile(mediaId);
      onMediaDelete(mediaId);
    } catch (error) {
      console.error('删除媒体文件失败:', error);
      toast.error('删除失败，请重试');
    }
  }, [onMediaDelete]);

  // 插入图片到编辑器
  const handleInsertImage = useCallback((media: MediaItem) => {
    if (onInsertImage) {
      onInsertImage(media);
      toast.success(`已插入图片：${media.name}`);
    }
  }, [onInsertImage]);

  // 打开排版样式选择弹窗
  const handleOpenLayoutModal = useCallback((media: MediaItem) => {
    setSelectedImageForLayout(media);
    setShowLayoutModal(true);
  }, []);

  // 关闭排版样式选择弹窗
  const handleCloseLayoutModal = useCallback(() => {
    setShowLayoutModal(false);
    setSelectedImageForLayout(null);
  }, []);

  // 插入指定样式的图片
  const handleInsertWithLayout = useCallback((layoutType: ImageLayoutType) => {
    if (!selectedImageForLayout) return;
    
    const imageItems = mediaItems.filter(item => item.type === 'image');
    let imagesToInsert: MediaItem[] = [];
    
    switch (layoutType) {
      case 'single':
        imagesToInsert = [selectedImageForLayout];
        break;
      case 'double':
        // 找到选中图片的索引，取它和下一张图片
        const selectedIndex = imageItems.findIndex(item => item.id === selectedImageForLayout.id);
        if (selectedIndex >= 0 && selectedIndex < imageItems.length - 1) {
          imagesToInsert = imageItems.slice(selectedIndex, selectedIndex + 2);
        } else if (imageItems.length >= 2) {
          imagesToInsert = imageItems.slice(0, 2);
        }
        break;
      case 'triple':
        // 找到选中图片的索引，取它和后面两张图片
        const selectedIdx = imageItems.findIndex(item => item.id === selectedImageForLayout.id);
        if (selectedIdx >= 0 && selectedIdx < imageItems.length - 2) {
          imagesToInsert = imageItems.slice(selectedIdx, selectedIdx + 3);
        } else if (imageItems.length >= 3) {
          imagesToInsert = imageItems.slice(0, 3);
        }
        break;
    }
    
    if (imagesToInsert.length > 0 && onInsertImageLayout) {
      onInsertImageLayout(layoutType, imagesToInsert);
      const layoutNames = { single: '单图', double: '一行2图', triple: '一行3图' };
      toast.success(`已插入${layoutNames[layoutType]}排版`);
      handleCloseLayoutModal();
    }
  }, [selectedImageForLayout, mediaItems, onInsertImageLayout, handleCloseLayoutModal]);

  // 处理图片选择
  const handleImageSelect = useCallback((mediaId: string) => {
    setSelectedImages(prev => {
      if (prev.includes(mediaId)) {
        return prev.filter(id => id !== mediaId);
      } else {
        return [...prev, mediaId];
      }
    });
  }, []);

  // 清除选择
  const clearSelection = useCallback(() => {
    setSelectedImages([]);
  }, []);

  // 移动图片顺序
  const moveImage = useCallback((mediaId: string, direction: 'up' | 'down') => {
    setSelectedImages(prev => {
      const currentIndex = prev.indexOf(mediaId);
      if (currentIndex === -1) return prev;
      
      const newArray = [...prev];
      const targetIndex = direction === 'up' ? currentIndex - 1 : currentIndex + 1;
      
      if (targetIndex >= 0 && targetIndex < newArray.length) {
        [newArray[currentIndex], newArray[targetIndex]] = [newArray[targetIndex], newArray[currentIndex]];
      }
      
      return newArray;
    });
  }, []);

  // 插入图片布局
  const handleInsertLayout = useCallback((layoutType: ImageLayoutType, images: MediaItem[]) => {
    if (onInsertImageLayout) {
      onInsertImageLayout(layoutType, images);
      toast.success(`已插入${layoutType === 'single' ? '单图' : layoutType === 'double' ? '双图' : '三图'}排版`);
    }
  }, [onInsertImageLayout]);

  // 批量插入选中的图片
  const handleBatchInsert = useCallback(() => {
    const selectedMediaItems = selectedImages.map(id => 
      mediaItems.find(item => item.id === id)
    ).filter(Boolean) as MediaItem[];
    
    if (selectedMediaItems.length === 0) {
      toast.error('请先选择图片');
      return;
    }
    
    selectedMediaItems.forEach(media => {
      if (onInsertImage) {
        onInsertImage(media);
      }
    });
    
    toast.success(`已插入 ${selectedMediaItems.length} 张图片`);
    clearSelection();
  }, [selectedImages, mediaItems, onInsertImage, clearSelection]);

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200">
      {/* 面板标题和标签页 */}
      <div className="border-b border-gray-200">
        <div className="p-4 pb-0">
          <div className="flex items-center space-x-2 mb-3">
            <Image className="w-5 h-5 text-gray-600" />
            <h3 className="font-medium text-gray-900">媒体文件</h3>
          </div>
        </div>
        
        {/* 标签页 */}
        <div className="flex">
          <button
            onClick={() => setActiveTab('upload')}
            className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${
              activeTab === 'upload'
                ? 'border-blue-500 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            <Upload className="w-4 h-4 inline mr-1" />
            上传管理
          </button>
          <button
            onClick={() => setActiveTab('layout')}
            className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${
              activeTab === 'layout'
                ? 'border-blue-500 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            <Grid className="w-4 h-4 inline mr-1" />
            图片排版
          </button>
        </div>
      </div>

      {/* 内容区域 */}
      {activeTab === 'upload' && (
        <div>
          {/* 上传区域 */}
          <div className="p-4">
        <div
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          onClick={handleClickUpload}
          className={`relative border-2 border-dashed rounded-lg p-6 text-center cursor-pointer transition-all duration-200 ${
            isDragging
              ? 'border-blue-500 bg-blue-50'
              : 'border-gray-300 hover:border-gray-400 hover:bg-gray-50'
          }`}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            multiple
            onChange={handleFileInputChange}
            className="hidden"
          />
          
          {isUploading ? (
            <div className="flex flex-col items-center space-y-2">
              <div className="w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
              <span className="text-sm text-gray-600">处理中...</span>
            </div>
          ) : (
            <div className="flex flex-col items-center space-y-2">
              <Upload className="w-8 h-8 text-gray-400" />
              <div className="text-sm text-gray-600">
                <span className="font-medium text-blue-500">点击上传</span>
                <span> 或拖拽文件到此处</span>
              </div>
              <div className="text-xs text-gray-500">
                支持 JPG、PNG、GIF 格式，单个文件不超过 10MB
              </div>
            </div>
          )}
          </div>
        </div>

        {/* 已上传的媒体文件列表 */}
        {mediaItems.length > 0 && (
          <div className="border-t border-gray-100 p-4">
            <div className="flex items-center justify-between mb-4">
              <h4 className="text-sm font-medium text-gray-900">
                已上传文件 ({mediaItems.length})
                {selectedImages.length > 0 && (
                  <span className="ml-2 text-blue-600">已选择 {selectedImages.length} 张</span>
                )}
              </h4>
              
              {selectedImages.length > 0 && (
                <div className="flex items-center space-x-2">
                  <button
                    onClick={handleBatchInsert}
                    className="px-3 py-1 bg-blue-500 hover:bg-blue-600 text-white text-xs rounded-md transition-colors"
                  >
                    批量插入
                  </button>
                  <button
                    onClick={clearSelection}
                    className="px-3 py-1 bg-gray-500 hover:bg-gray-600 text-white text-xs rounded-md transition-colors"
                  >
                    清除选择
                  </button>
                </div>
              )}
            </div>
          
            <div className="space-y-4">
              {mediaItems.map((media, index) => {
                const isSelected = selectedImages.includes(media.id);
                const selectedIndex = selectedImages.indexOf(media.id);
                
                return (
                  <div
                    key={media.id}
                    className={`relative group rounded-lg p-3 transition-colors border-2 ${
                      isSelected 
                        ? 'bg-blue-50 border-blue-200' 
                        : 'bg-gray-50 border-gray-200 hover:bg-gray-100'
                    }`}
                  >
                    {/* 选择指示器 */}
                    {isSelected && (
                      <div className="absolute top-2 left-2 w-6 h-6 bg-blue-500 text-white rounded-full flex items-center justify-center text-xs font-bold z-10">
                        {selectedIndex + 1}
                      </div>
                    )}
                    
                    {/* 删除按钮 */}
                    <button
                      onClick={() => handleDeleteMedia(media.id)}
                      className="absolute top-2 right-2 w-6 h-6 bg-red-500 hover:bg-red-600 text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity z-10"
                      title="删除文件"
                    >
                      <X className="w-3 h-3" />
                    </button>

                    {/* 文件预览和信息 */}
                    <div 
                      className="flex items-center space-x-3 cursor-pointer"
                      onClick={() => handleImageSelect(media.id)}
                    >
                      {media.type === 'image' ? (
                        <div className={`w-16 h-16 bg-gray-200 rounded-lg overflow-hidden flex-shrink-0 border-2 ${
                          isSelected ? 'border-blue-400' : 'border-gray-300'
                        }`}>
                          <img
                            src={media.url}
                            alt={media.name}
                            className="w-full h-full object-cover"
                            onError={(e) => {
                              const target = e.target as HTMLImageElement;
                              target.style.display = 'none';
                              target.nextElementSibling?.classList.remove('hidden');
                            }}
                          />
                          <div className="hidden w-full h-full flex items-center justify-center">
                            <FileImage className="w-8 h-8 text-gray-400" />
                          </div>
                        </div>
                      ) : (
                        <div className={`w-16 h-16 bg-gray-200 rounded-lg flex items-center justify-center flex-shrink-0 border-2 ${
                          isSelected ? 'border-blue-400' : 'border-gray-300'
                        }`}>
                          <FileImage className="w-8 h-8 text-gray-400" />
                        </div>
                      )}

                      {/* 文件信息 */}
                      <div className="flex-1 min-w-0">
                        <div className={`text-sm font-medium truncate mb-1 ${
                          isSelected ? 'text-blue-900' : 'text-gray-900'
                        }`}>
                          {media.name}
                        </div>
                        <div className="text-xs text-gray-500 mb-2">
                          {media.type.toUpperCase()}
                          {isSelected && ' • 已选择'}
                        </div>
                        
                        {/* 操作按钮 */}
                        <div className="flex items-center space-x-2">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleOpenLayoutModal(media);
                            }}
                            className="inline-flex items-center space-x-1 px-3 py-1 bg-blue-500 hover:bg-blue-600 text-white text-xs rounded-md transition-colors"
                            title="选择排版样式插入"
                          >
                            <Layout className="w-3 h-3" />
                            <span>插入</span>
                          </button>
                          
                          {isSelected && selectedIndex > 0 && (
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                moveImage(media.id, 'up');
                              }}
                              className="p-1 bg-gray-500 hover:bg-gray-600 text-white rounded transition-colors"
                              title="上移"
                            >
                              <ArrowUp className="w-3 h-3" />
                            </button>
                          )}
                          
                          {isSelected && selectedIndex < selectedImages.length - 1 && (
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                moveImage(media.id, 'down');
                              }}
                              className="p-1 bg-gray-500 hover:bg-gray-600 text-white rounded transition-colors"
                              title="下移"
                            >
                              <ArrowDown className="w-3 h-3" />
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
        </div>
      )}
      
      {/* 图片排版标签页 */}
      {activeTab === 'layout' && (
        <div className="p-0">
          <ImageLayout
            mediaItems={mediaItems}
            onInsertLayout={handleInsertLayout}
            theme={theme}
          />
        </div>
      )}

      {/* 使用提示 */}
      <div className="border-t border-gray-100 p-4 pt-5 bg-gray-50 rounded-b-lg mt-2">
        <div className="flex items-start space-x-3">
          <AlertCircle className="w-4 h-4 text-blue-500 mt-0.5 flex-shrink-0" />
          <div className="text-xs text-gray-600">
            <div className="font-medium mb-2">使用提示：</div>
            <ul className="space-y-1.5 leading-relaxed">
              <li>• 上传的图片会自动压缩优化</li>
              <li>• 点击图片下方的"插入"按钮选择排版样式</li>
              <li>• 支持单图、一行2图、一行3图三种排版</li>
              <li>• 文件会保存在本地，刷新页面不会丢失</li>
            </ul>
          </div>
        </div>
      </div>

      {/* 排版样式选择弹窗 */}
      {showLayoutModal && selectedImageForLayout && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50" onClick={handleCloseLayoutModal}>
          <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            {/* 弹窗标题 */}
            <div className="border-b border-gray-200 p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <Layout className="w-5 h-5 text-gray-600" />
                  <h3 className="font-medium text-gray-900">选择排版样式</h3>
                </div>
                <button
                  onClick={handleCloseLayoutModal}
                  className="w-6 h-6 bg-gray-100 hover:bg-gray-200 rounded-full flex items-center justify-center transition-colors"
                >
                  <X className="w-4 h-4 text-gray-600" />
                </button>
              </div>
              <p className="text-sm text-gray-500 mt-1">
                为图片 "{selectedImageForLayout.name}" 选择合适的排版样式
              </p>
            </div>

            {/* 排版样式选项 */}
            <div className="p-6 space-y-6">
              {/* 单图样式 */}
              <div className="border border-gray-200 rounded-lg p-4 hover:border-blue-300 transition-colors">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center space-x-2">
                    <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
                    <h4 className="font-medium text-gray-900">单图样式</h4>
                    <span className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded">居中显示</span>
                  </div>
                  <button
                    onClick={() => handleInsertWithLayout('single')}
                    className="px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white text-sm rounded-md transition-colors"
                  >
                    插入单图
                  </button>
                </div>
                <div className="bg-gray-50 rounded-lg p-3">
                  <div className="w-32 h-24 mx-auto bg-gray-200 rounded-md overflow-hidden">
                    <img
                      src={selectedImageForLayout.url}
                      alt={selectedImageForLayout.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                </div>
                <p className="text-xs text-gray-500 mt-2">适合重点展示单张图片，图片居中显示</p>
              </div>

              {/* 一行2图样式 */}
              {mediaItems.filter(item => item.type === 'image').length >= 2 && (
                <div className="border border-gray-200 rounded-lg p-4 hover:border-green-300 transition-colors">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center space-x-2">
                      <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                      <h4 className="font-medium text-gray-900">一行2图样式</h4>
                      <span className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded">左右并排</span>
                    </div>
                    <button
                      onClick={() => handleInsertWithLayout('double')}
                      className="px-4 py-2 bg-green-500 hover:bg-green-600 text-white text-sm rounded-md transition-colors"
                    >
                      插入2图
                    </button>
                  </div>
                  <div className="bg-gray-50 rounded-lg p-3">
                    <div className="flex gap-2 max-w-64 mx-auto">
                      {(() => {
                        const imageItems = mediaItems.filter(item => item.type === 'image');
                        const selectedIndex = imageItems.findIndex(item => item.id === selectedImageForLayout.id);
                        const images = selectedIndex >= 0 && selectedIndex < imageItems.length - 1 
                          ? imageItems.slice(selectedIndex, selectedIndex + 2)
                          : imageItems.slice(0, 2);
                        return images.map((img, idx) => (
                          <div key={idx} className="flex-1 h-20 bg-gray-200 rounded-md overflow-hidden">
                            <img src={img.url} alt={img.name} className="w-full h-full object-cover" />
                          </div>
                        ));
                      })()
                      }
                    </div>
                  </div>
                  <p className="text-xs text-gray-500 mt-2">适合对比展示或并列展示两张图片</p>
                </div>
              )}

              {/* 一行3图样式 */}
              {mediaItems.filter(item => item.type === 'image').length >= 3 && (
                <div className="border border-gray-200 rounded-lg p-4 hover:border-purple-300 transition-colors">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center space-x-2">
                      <div className="w-3 h-3 bg-purple-500 rounded-full"></div>
                      <h4 className="font-medium text-gray-900">一行3图样式</h4>
                      <span className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded">三图并排</span>
                    </div>
                    <button
                      onClick={() => handleInsertWithLayout('triple')}
                      className="px-4 py-2 bg-purple-500 hover:bg-purple-600 text-white text-sm rounded-md transition-colors"
                    >
                      插入3图
                    </button>
                  </div>
                  <div className="bg-gray-50 rounded-lg p-3">
                    <div className="flex gap-1 max-w-72 mx-auto">
                      {(() => {
                        const imageItems = mediaItems.filter(item => item.type === 'image');
                        const selectedIdx = imageItems.findIndex(item => item.id === selectedImageForLayout.id);
                        const images = selectedIdx >= 0 && selectedIdx < imageItems.length - 2
                          ? imageItems.slice(selectedIdx, selectedIdx + 3)
                          : imageItems.slice(0, 3);
                        return images.map((img, idx) => (
                          <div key={idx} className="flex-1 h-16 bg-gray-200 rounded-md overflow-hidden">
                            <img src={img.url} alt={img.name} className="w-full h-full object-cover" />
                          </div>
                        ));
                      })()
                      }
                    </div>
                  </div>
                  <p className="text-xs text-gray-500 mt-2">适合产品展示或多角度展示三张图片</p>
                </div>
              )}
            </div>

            {/* 弹窗底部 */}
            <div className="border-t border-gray-200 p-4 bg-gray-50 rounded-b-lg">
              <div className="text-xs text-gray-600">
                <div className="font-medium mb-1">💡 排版提示：</div>
                <p>选择合适的排版样式可以让你的文章更加美观和易读。单图适合重点展示，多图适合对比或并列展示。</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MediaUpload;