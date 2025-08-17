import React, { useCallback } from 'react';
import { Grid, Image, RotateCcw } from 'lucide-react';
import { StyleConfig } from '../lib/styles';

interface MediaItem {
  id: string;
  url: string;
  type: 'image' | 'video' | 'audio';
  name: string;
}

export type ImageLayoutType = 'single' | 'double' | 'triple';

interface ImageLayoutProps {
  mediaItems: MediaItem[];
  onInsertLayout: (layoutType: ImageLayoutType, images: MediaItem[]) => void;
  theme: StyleConfig;
}

const ImageLayout: React.FC<ImageLayoutProps> = ({
  mediaItems,
  onInsertLayout,
  theme
}) => {
  // 过滤出图片类型的媒体文件
  const imageItems = mediaItems.filter(item => item.type === 'image');

  // 插入单图布局
  const insertSingleImage = useCallback((image: MediaItem) => {
    onInsertLayout('single', [image]);
  }, [onInsertLayout]);

  // 插入双图布局
  const insertDoubleImages = useCallback((images: MediaItem[]) => {
    if (images.length >= 2) {
      onInsertLayout('double', images.slice(0, 2));
    }
  }, [onInsertLayout]);

  // 插入三图布局
  const insertTripleImages = useCallback((images: MediaItem[]) => {
    if (images.length >= 3) {
      onInsertLayout('triple', images.slice(0, 3));
    }
  }, [onInsertLayout]);

  // 生成图片布局HTML - 直接使用HTML表格结构确保微信公众号兼容性
  const generateLayoutHTML = useCallback((layoutType: ImageLayoutType, images: MediaItem[]): string => {
    const baseImageStyle = `width: 100%; height: auto; border-radius: 8px; box-shadow: 0 2px 8px rgba(0,0,0,0.1);`;

    switch (layoutType) {
      case 'single':
        // 单图布局：使用div align="center"居中显示
        return `<div align="center" style="margin: 20px 0;"><img src="${images[0].url}" alt="${images[0].name}" data-media-id="${images[0].id}" style="${baseImageStyle}" /></div>`;

      case 'double':
        // 双图布局：使用HTML表格实现水平排列
        return `<table align="center" style="margin: 20px 0; width: 100%; max-width: 600px; border-collapse: collapse;"><tr><td style="width: 50%; padding: 0 4px; vertical-align: top;"><img src="${images[0].url}" alt="${images[0].name}" data-media-id="${images[0].id}" style="${baseImageStyle}" /></td><td style="width: 50%; padding: 0 4px; vertical-align: top;"><img src="${images[1].url}" alt="${images[1].name}" data-media-id="${images[1].id}" style="${baseImageStyle}" /></td></tr></table>`;

      case 'triple':
        // 三图布局：使用HTML表格实现水平排列
        return `<table align="center" style="margin: 20px 0; width: 100%; max-width: 600px; border-collapse: collapse;"><tr><td style="width: 33.33%; padding: 0 4px; vertical-align: top;"><img src="${images[0].url}" alt="${images[0].name}" data-media-id="${images[0].id}" style="${baseImageStyle}" /></td><td style="width: 33.33%; padding: 0 4px; vertical-align: top;"><img src="${images[1].url}" alt="${images[1].name}" data-media-id="${images[1].id}" style="${baseImageStyle}" /></td><td style="width: 33.33%; padding: 0 4px; vertical-align: top;"><img src="${images[2].url}" alt="${images[2].name}" data-media-id="${images[2].id}" style="${baseImageStyle}" /></td></tr></table>`;

      default:
        return '';
    }
  }, []);

  if (imageItems.length === 0) {
    return (
      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        <div className="border-b border-gray-200 p-4">
          <div className="flex items-center space-x-2">
            <Grid className="w-5 h-5 text-gray-600" />
            <h3 className="font-medium text-gray-900">图片排版</h3>
          </div>
          <p className="text-sm text-gray-500 mt-1">
            选择多张图片进行排版布局
          </p>
        </div>
        
        <div className="p-8 text-center">
          <Image className="w-12 h-12 text-gray-300 mx-auto mb-3" />
          <div className="text-sm text-gray-500">
            请先上传图片文件
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200">
      {/* 面板标题 */}
      <div className="border-b border-gray-200 p-4">
        <div className="flex items-center space-x-2">
          <Grid className="w-5 h-5 text-gray-600" />
          <h3 className="font-medium text-gray-900">图片排版</h3>
        </div>
        <p className="text-sm text-gray-500 mt-1">
          选择图片排版样式，点击插入到编辑器
        </p>
      </div>

      <div className="p-4 space-y-6">
        {/* 单图排版 */}
        <div>
          <h4 className="text-sm font-medium text-gray-900 mb-3 flex items-center">
            <div className="w-2 h-2 bg-blue-500 rounded-full mr-2"></div>
            单图排版
          </h4>
          <div className="grid grid-cols-2 gap-3">
            {imageItems.slice(0, 4).map((image) => (
              <div key={image.id} className="relative group">
                <div className="aspect-square bg-gray-100 rounded-lg overflow-hidden border border-gray-200">
                  <img
                    src={image.url}
                    alt={image.name}
                    className="w-full h-full object-cover"
                  />
                </div>
                <button
                  onClick={() => insertSingleImage(image)}
                  className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-40 transition-all duration-200 rounded-lg flex items-center justify-center opacity-0 group-hover:opacity-100"
                >
                  <span className="bg-white text-gray-900 px-3 py-1 rounded-md text-xs font-medium">
                    插入单图
                  </span>
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* 一行2图排版 */}
        {imageItems.length >= 2 && (
          <div>
            <h4 className="text-sm font-medium text-gray-900 mb-3 flex items-center">
              <div className="w-2 h-2 bg-green-500 rounded-full mr-2"></div>
              一行2图排版
            </h4>
            <div className="space-y-3">
              {/* 生成所有可能的2图组合 */}
              {Array.from({ length: Math.min(3, Math.floor(imageItems.length / 2)) }, (_, i) => {
                const startIndex = i * 2;
                const images = imageItems.slice(startIndex, startIndex + 2);
                return (
                  <div key={`double-${i}`} className="relative group">
                    <div className="flex gap-2 bg-gray-50 p-3 rounded-lg border border-gray-200">
                      {images.map((image) => (
                        <div key={image.id} className="flex-1 aspect-square bg-gray-100 rounded-md overflow-hidden">
                          <img
                            src={image.url}
                            alt={image.name}
                            className="w-full h-full object-cover"
                          />
                        </div>
                      ))}
                    </div>
                    <button
                      onClick={() => insertDoubleImages(images)}
                      className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-40 transition-all duration-200 rounded-lg flex items-center justify-center opacity-0 group-hover:opacity-100"
                    >
                      <span className="bg-white text-gray-900 px-3 py-1 rounded-md text-xs font-medium">
                        插入2图排版
                      </span>
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* 一行3图排版 */}
        {imageItems.length >= 3 && (
          <div>
            <h4 className="text-sm font-medium text-gray-900 mb-3 flex items-center">
              <div className="w-2 h-2 bg-purple-500 rounded-full mr-2"></div>
              一行3图排版
            </h4>
            <div className="space-y-3">
              {/* 生成所有可能的3图组合 */}
              {Array.from({ length: Math.min(2, Math.floor(imageItems.length / 3)) }, (_, i) => {
                const startIndex = i * 3;
                const images = imageItems.slice(startIndex, startIndex + 3);
                return (
                  <div key={`triple-${i}`} className="relative group">
                    <div className="flex gap-2 bg-gray-50 p-3 rounded-lg border border-gray-200">
                      {images.map((image) => (
                        <div key={image.id} className="flex-1 aspect-square bg-gray-100 rounded-md overflow-hidden">
                          <img
                            src={image.url}
                            alt={image.name}
                            className="w-full h-full object-cover"
                          />
                        </div>
                      ))}
                    </div>
                    <button
                      onClick={() => insertTripleImages(images)}
                      className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-40 transition-all duration-200 rounded-lg flex items-center justify-center opacity-0 group-hover:opacity-100"
                    >
                      <span className="bg-white text-gray-900 px-3 py-1 rounded-md text-xs font-medium">
                        插入3图排版
                      </span>
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* 使用提示 */}
      <div className="border-t border-gray-100 p-4 bg-gray-50 rounded-b-lg">
        <div className="text-xs text-gray-600">
          <div className="font-medium mb-1">💡 排版提示：</div>
          <ul className="space-y-1">
            <li>• <strong>单图：</strong>适合重点展示，居中显示</li>
            <li>• <strong>一行2图：</strong>适合对比展示，左右并排</li>
            <li>• <strong>一行3图：</strong>适合产品展示，三图并排</li>
            <li>• 图片会自动适配容器大小，保持比例</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default ImageLayout;

// 导出生成布局HTML的函数供其他组件使用
export const generateImageLayoutHTML = (layoutType: ImageLayoutType, images: MediaItem[]): string => {
  const baseImageStyle = `
    width: 100%;
    height: auto;
    border-radius: 8px;
    box-shadow: 0 2px 8px rgba(0,0,0,0.1);
    object-fit: cover;
  `;

  switch (layoutType) {
    case 'single':
      return `
        <div class="image-layout-single" style="
          margin: 20px 0;
          text-align: center;
        ">
          <img src="${images[0].url}" alt="${images[0].name}" 
               data-media-id="${images[0].id}"
               style="${baseImageStyle} max-width: 100%;" />
        </div>
      `;

    case 'double':
      return `
        <div class="image-layout-double" style="
          margin: 20px 0;
          display: flex;
          gap: 12px;
          align-items: flex-start;
        ">
          <div style="flex: 1;">
            <img src="${images[0].url}" alt="${images[0].name}" 
                 data-media-id="${images[0].id}"
                 style="${baseImageStyle}" />
          </div>
          <div style="flex: 1;">
            <img src="${images[1].url}" alt="${images[1].name}" 
                 data-media-id="${images[1].id}"
                 style="${baseImageStyle}" />
          </div>
        </div>
      `;

    case 'triple':
      return `
        <div class="image-layout-triple" style="
          margin: 20px 0;
          display: flex;
          gap: 8px;
          align-items: flex-start;
        ">
          <div style="flex: 1;">
            <img src="${images[0].url}" alt="${images[0].name}" 
                 data-media-id="${images[0].id}"
                 style="${baseImageStyle}" />
          </div>
          <div style="flex: 1;">
            <img src="${images[1].url}" alt="${images[1].name}" 
                 data-media-id="${images[1].id}"
                 style="${baseImageStyle}" />
          </div>
          <div style="flex: 1;">
            <img src="${images[2].url}" alt="${images[2].name}" 
                 data-media-id="${images[2].id}"
                 style="${baseImageStyle}" />
          </div>
        </div>
      `;

    default:
      return '';
  }
};