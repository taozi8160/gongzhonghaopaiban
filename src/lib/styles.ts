// 四大色系样式配置
export interface StyleConfig {
  id: string;
  name: string;
  description: string;
  theme: 'avocado' | 'orange' | 'blue' | 'gray';
  colors: {
    primary: string;
    secondary: string;
    accent: string;
    text: string;
    background: string;
  };
  h1: React.CSSProperties;
  h2: React.CSSProperties;
  h3: React.CSSProperties;
  paragraph: React.CSSProperties;
  emphasis: React.CSSProperties;
}

// 牛油果绿系
const avocadoTheme: StyleConfig = {
  id: 'avocado',
  name: '牛油果绿系',
  description: '清新自然，温和舒适的绿色系',
  theme: 'avocado',
  colors: {
    primary: '#9CAF88',
    secondary: '#B8D4A8',
    accent: '#7A8B6C',
    text: '#2D5016',
    background: '#F8FBF6'
  },
  h1: {
    fontSize: '24px',
    fontWeight: 'bold',
    color: '#2D5016',
    backgroundColor: '#9CAF88',
    padding: '12px 20px',
    margin: '20px 0 15px 0',
    textAlign: 'center',
    borderRadius: '8px',
    boxShadow: '0 2px 4px rgba(156, 175, 136, 0.3)'
  },
  h2: {
    fontSize: '20px',
    fontWeight: 'bold',
    color: '#2D5016',
    borderLeft: '4px solid #9CAF88',
    paddingLeft: '16px',
    paddingTop: '8px',
    paddingBottom: '8px',
    margin: '15px 0 10px 0',
    backgroundColor: '#F8FBF6'
  },
  h3: {
    fontSize: '18px',
    fontWeight: '600',
    color: '#2D5016',
    borderBottom: '2px solid #B8D4A8',
    paddingBottom: '8px',
    margin: '10px 0 8px 0'
  },
  paragraph: {
    fontSize: '16px',
    lineHeight: '1.6',
    color: '#333',
    margin: '12px 0'
  },
  emphasis: {
    color: '#9CAF88',
    fontWeight: '600',
    background: 'rgba(156, 175, 136, 0.1)',
    padding: '2px 6px',
    borderRadius: '4px'
  }
};

// 活力橙系
const orangeTheme: StyleConfig = {
  id: 'orange',
  name: '活力橙系',
  description: '活力四射，温暖热情的橙色系',
  theme: 'orange',
  colors: {
    primary: '#FF8C42',
    secondary: '#FFB380',
    accent: '#E6732A',
    text: '#8B4513',
    background: '#FFF8F0'
  },
  h1: {
    fontSize: '24px',
    fontWeight: 'bold',
    color: '#8B4513',
    backgroundColor: '#FF8C42',
    padding: '12px 20px',
    margin: '20px 0 15px 0',
    textAlign: 'center',
    borderRadius: '8px',
    boxShadow: '0 2px 4px rgba(255, 140, 66, 0.3)'
  },
  h2: {
    fontSize: '20px',
    fontWeight: 'bold',
    color: '#8B4513',
    borderLeft: '4px solid #FF8C42',
    paddingLeft: '16px',
    paddingTop: '8px',
    paddingBottom: '8px',
    margin: '15px 0 10px 0',
    backgroundColor: '#FFF8F0'
  },
  h3: {
    fontSize: '18px',
    fontWeight: '600',
    color: '#8B4513',
    borderBottom: '2px solid #FFB380',
    paddingBottom: '8px',
    margin: '10px 0 8px 0'
  },
  paragraph: {
    fontSize: '16px',
    lineHeight: '1.6',
    color: '#333',
    margin: '12px 0'
  },
  emphasis: {
    color: '#FF8C42',
    fontWeight: '600',
    background: 'rgba(255, 140, 66, 0.1)',
    padding: '2px 6px',
    borderRadius: '4px'
  }
};

// 天空蓝系
const blueTheme: StyleConfig = {
  id: 'blue',
  name: '天空蓝系',
  description: '专业稳重，清爽宁静的蓝色系',
  theme: 'blue',
  colors: {
    primary: '#4A90E2',
    secondary: '#7BB3F0',
    accent: '#2E5C8A',
    text: '#1E3A5F',
    background: '#F0F7FF'
  },
  h1: {
    fontSize: '24px',
    fontWeight: 'bold',
    color: '#1E3A5F',
    backgroundColor: '#4A90E2',
    padding: '12px 20px',
    margin: '20px 0 15px 0',
    textAlign: 'center',
    borderRadius: '8px',
    boxShadow: '0 2px 4px rgba(74, 144, 226, 0.3)'
  },
  h2: {
    fontSize: '20px',
    fontWeight: 'bold',
    color: '#1E3A5F',
    borderLeft: '4px solid #4A90E2',
    paddingLeft: '16px',
    paddingTop: '8px',
    paddingBottom: '8px',
    margin: '15px 0 10px 0',
    backgroundColor: '#F0F7FF'
  },
  h3: {
    fontSize: '18px',
    fontWeight: '600',
    color: '#1E3A5F',
    borderBottom: '2px solid #7BB3F0',
    paddingBottom: '8px',
    margin: '10px 0 8px 0'
  },
  paragraph: {
    fontSize: '16px',
    lineHeight: '1.6',
    color: '#333',
    margin: '12px 0'
  },
  emphasis: {
    color: '#4A90E2',
    fontWeight: '600',
    background: 'rgba(74, 144, 226, 0.1)',
    padding: '2px 6px',
    borderRadius: '4px'
  }
};

// 高级灰系
const grayTheme: StyleConfig = {
  id: 'gray',
  name: '高级灰系',
  description: '简约高级，商务专业的灰色系',
  theme: 'gray',
  colors: {
    primary: '#6C7B7F',
    secondary: '#9EAEB2',
    accent: '#4A5759',
    text: '#2C3E50',
    background: '#F8F9FA'
  },
  h1: {
    fontSize: '24px',
    fontWeight: 'bold',
    color: '#2C3E50',
    backgroundColor: '#6C7B7F',
    padding: '12px 20px',
    margin: '20px 0 15px 0',
    textAlign: 'center',
    borderRadius: '8px',
    boxShadow: '0 2px 4px rgba(108, 123, 127, 0.3)'
  },
  h2: {
    fontSize: '20px',
    fontWeight: 'bold',
    color: '#2C3E50',
    borderLeft: '4px solid #6C7B7F',
    paddingLeft: '16px',
    paddingTop: '8px',
    paddingBottom: '8px',
    margin: '15px 0 10px 0',
    backgroundColor: '#F8F9FA'
  },
  h3: {
    fontSize: '18px',
    fontWeight: '600',
    color: '#2C3E50',
    borderBottom: '2px solid #9EAEB2',
    paddingBottom: '8px',
    margin: '10px 0 8px 0'
  },
  paragraph: {
    fontSize: '16px',
    lineHeight: '1.6',
    color: '#333',
    margin: '12px 0'
  },
  emphasis: {
    color: '#6C7B7F',
    fontWeight: '600',
    background: 'rgba(108, 123, 127, 0.1)',
    padding: '2px 6px',
    borderRadius: '4px'
  }
};

export const THEME_CONFIGS: StyleConfig[] = [
  avocadoTheme,
  orangeTheme,
  blueTheme,
  grayTheme
];

export const getThemeById = (id: string): StyleConfig | undefined => {
  return THEME_CONFIGS.find(theme => theme.id === id);
};

export const getDefaultTheme = (): StyleConfig => {
  return avocadoTheme;
};

// 样式转换为内联样式的工具函数
export const convertToInlineStyle = (styles: React.CSSProperties): string => {
  return Object.entries(styles)
    .map(([key, value]) => {
      const cssKey = key.replace(/([A-Z])/g, '-$1').toLowerCase();
      return `${cssKey}: ${value}`;
    })
    .join('; ');
};

// 生成微信兼容的HTML
export const generateWechatHTML = async (
  content: string, 
  theme: StyleConfig, 
  mediaItems: Array<{id: string; url: string; type: string; name: string}> = [],
  getBase64Image?: (id: string) => Promise<string | null>
): Promise<string> => {
  if (!content.trim()) return '';
  
  // 处理内容，应用主题样式
  let processedContent = content;
  
  // 替换H2标题样式
  processedContent = processedContent.replace(
    /<h2[^>]*>(.*?)<\/h2>/gi,
    `<h2 style="${convertToInlineStyle(theme.h2)}">$1</h2>`
  );
  
  // 替换H3标题样式
  processedContent = processedContent.replace(
    /<h3[^>]*>(.*?)<\/h3>/gi,
    `<h3 style="${convertToInlineStyle(theme.h3)}">$1</h3>`
  );
  
  // 替换段落样式
  processedContent = processedContent.replace(
    /<p[^>]*>(.*?)<\/p>/gi,
    `<p style="${convertToInlineStyle(theme.paragraph)}">$1</p>`
  );
  
  // 替换强调样式
  processedContent = processedContent.replace(
    /<strong[^>]*>(.*?)<\/strong>/gi,
    `<span style="${convertToInlineStyle(theme.emphasis)}">$1</span>`
  );
  
  // 处理图片布局样式，使用HTML表格替代CSS布局以确保微信公众号兼容性
  processedContent = processedContent
    // 处理单图布局 - 使用div align="center"居中显示
    .replace(
      /<div[^>]*class="image-layout-single"[^>]*>([\s\S]*?)<\/div>/g,
      '<div align="center" style="margin: 20px 0;">$1</div>'
    )
    // 处理双图布局 - 使用HTML表格实现水平排列
    .replace(
      /<div[^>]*class="image-layout-double"[^>]*>([\s\S]*?)<\/div>/g,
      (match, innerContent) => {
        // 提取图片内容
        const imgMatches = innerContent.match(/<div[^>]*>([\s\S]*?)<\/div>/g) || [];
        if (imgMatches.length >= 2) {
          const img1 = imgMatches[0].replace(/<div[^>]*>([\s\S]*?)<\/div>/, '$1');
          const img2 = imgMatches[1].replace(/<div[^>]*>([\s\S]*?)<\/div>/, '$1');
          return `<table align="center" style="margin: 20px 0; width: 100%; max-width: 600px; border-collapse: collapse;"><tr><td style="width: 50%; padding: 0 4px; vertical-align: top;">${img1}</td><td style="width: 50%; padding: 0 4px; vertical-align: top;">${img2}</td></tr></table>`;
        }
        return match;
      }
    )
    // 处理三图布局 - 使用HTML表格实现水平排列
    .replace(
      /<div[^>]*class="image-layout-triple"[^>]*>([\s\S]*?)<\/div>/g,
      (match, innerContent) => {
        // 提取图片内容
        const imgMatches = innerContent.match(/<div[^>]*>([\s\S]*?)<\/div>/g) || [];
        if (imgMatches.length >= 3) {
          const img1 = imgMatches[0].replace(/<div[^>]*>([\s\S]*?)<\/div>/, '$1');
          const img2 = imgMatches[1].replace(/<div[^>]*>([\s\S]*?)<\/div>/, '$1');
          const img3 = imgMatches[2].replace(/<div[^>]*>([\s\S]*?)<\/div>/, '$1');
          return `<table align="center" style="margin: 20px 0; width: 100%; max-width: 600px; border-collapse: collapse;"><tr><td style="width: 33.33%; padding: 0 4px; vertical-align: top;">${img1}</td><td style="width: 33.33%; padding: 0 4px; vertical-align: top;">${img2}</td><td style="width: 33.33%; padding: 0 4px; vertical-align: top;">${img3}</td></tr></table>`;
        }
        return match;
      }
    )
    // 确保所有图片都有正确的内联样式，移除可能导致兼容性问题的CSS属性
    .replace(
      /<img([^>]*?)style="([^"]*?)"/g,
      (match, attrs, existingStyle) => {
        // 使用微信公众号兼容的基础样式，移除object-fit和display等可能不兼容的属性
        const baseStyle = 'width: 100%; height: auto; border-radius: 8px; box-shadow: 0 2px 8px rgba(0,0,0,0.1);';
        // 合并现有样式和基础样式
        const combinedStyle = existingStyle ? `${baseStyle} ${existingStyle}` : baseStyle;
        return `<img${attrs}style="${combinedStyle}"`;
      }
    )
    // 为没有style属性的图片添加基础样式
    .replace(
      /<img(?![^>]*style=)([^>]*)>/g,
      '<img$1 style="width: 100%; height: auto; border-radius: 8px; box-shadow: 0 2px 8px rgba(0,0,0,0.1);">'
    );
  
  // 处理所有img标签，将blob URL转换为base64格式（关键修复）
  if (getBase64Image) {
    // 创建媒体ID到base64的映射
    const mediaIdToBase64: { [key: string]: string } = {};
    
    // 预先获取所有图片的base64格式
    for (const media of mediaItems) {
      if (media.type === 'image') {
        try {
          const base64Url = await getBase64Image(media.id);
          if (base64Url) {
            mediaIdToBase64[media.id] = base64Url;
            console.log(`✅ 成功获取图片 ${media.name} 的base64格式`);
          } else {
            console.warn(`⚠️ 图片 ${media.name} base64转换失败，将使用原始URL`);
          }
        } catch (error) {
          console.error(`❌ 获取图片 ${media.name} base64失败:`, error);
        }
      }
    }
    
    // 替换所有带有data-media-id属性的img标签的src
    processedContent = processedContent.replace(
      /<img([^>]*?)data-media-id="([^"]+)"([^>]*?)src="([^"]+)"([^>]*?)>/g,
      (match, beforeId, mediaId, betweenIdSrc, originalSrc, afterSrc) => {
        const base64Url = mediaIdToBase64[mediaId];
        if (base64Url) {
          console.log(`🔄 替换图片 ${mediaId} 的URL为base64格式`);
          return `<img${beforeId}data-media-id="${mediaId}"${betweenIdSrc}src="${base64Url}"${afterSrc}>`;
        } else {
          console.log(`⚠️ 图片 ${mediaId} 保持原始URL: ${originalSrc}`);
          return match; // 保持原样
        }
      }
    );
    
    // 也处理src在data-media-id之前的情况
    processedContent = processedContent.replace(
      /<img([^>]*?)src="([^"]+)"([^>]*?)data-media-id="([^"]+)"([^>]*?)>/g,
      (match, beforeSrc, originalSrc, betweenSrcId, mediaId, afterId) => {
        const base64Url = mediaIdToBase64[mediaId];
        if (base64Url) {
          console.log(`🔄 替换图片 ${mediaId} 的URL为base64格式（src在前）`);
          return `<img${beforeSrc}src="${base64Url}"${betweenSrcId}data-media-id="${mediaId}"${afterId}>`;
        } else {
          console.log(`⚠️ 图片 ${mediaId} 保持原始URL: ${originalSrc}`);
          return match; // 保持原样
        }
      }
    );
  } else {
    console.warn('⚠️ 没有提供base64转换函数，图片将保持原始URL格式');
  }
  
  // 替换图片占位符为实际图片（向后兼容）
  mediaItems.forEach((media) => {
    if (media.type === 'image') {
      const imageHTML = `<div style="margin: 16px 0; text-align: center;"><img src="${media.url}" alt="${media.name}" style="max-width: 100%; height: auto; border-radius: 8px; box-shadow: 0 2px 8px rgba(0,0,0,0.1);" /></div>`;
      processedContent = processedContent.replace(
        /<div[^>]*class="image-placeholder"[^>]*>[^<]*<\/div>/g,
        imageHTML
      );
    }
  });
  
  // 最终清理：移除所有残留的class属性
  processedContent = processedContent
    .replace(/\s*class="[^"]*"/g, '')
    .replace(/\s*class='[^']*'/g, '')
    // 清理可能的多余空格
    .replace(/\s+>/g, '>')
    .replace(/<\s+/g, '<');
  
  return processedContent;
};