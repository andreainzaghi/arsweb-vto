export function checkDeviceAndBrowser() {
    const userAgent = window.navigator.userAgent;
  
    const isAndroid = /Android/i.test(userAgent);
    const isIOS = /iPad|iPhone|iPod/.test(userAgent) && !window.MSStream;
    const isSafari = /^((?!chrome|android).)*safari/i.test(userAgent);
  
    return { isAndroid, isIOS, isSafari };
  }