let base = import.meta.env.VITE_API_BASE || 'http://127.0.0.1:3030';
// #ifdef H5
base = import.meta.env.VITE_API_BASE || '';
// #endif
export const media = path => base + path;
export function get(path) {
  return new Promise((resolve, reject) => uni.request({
    url:base+'/api'+path,timeout:8000,
    success(response) {
      if (response.statusCode===200 && response.data?.code===0) resolve(response.data.data);
      else reject(new Error(response.data?.message || '读取失败'));
    },
    fail(){reject(new Error('连接失败，请稍后重试'));}
  }));
}
export function readSource(url) {
  // #ifdef H5
  window.open(url, '_blank', 'noopener');
  // #endif
  // #ifndef H5
  uni.setClipboardData({data:url});
  // #endif
}
