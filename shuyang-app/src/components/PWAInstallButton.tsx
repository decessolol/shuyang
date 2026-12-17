import React, { useState } from 'react';
import { Download, WifiOff, X } from 'lucide-react';
import { useOnlineStatus, usePWAInstall } from '../hooks/usePWAInstall';

export const PWAInstallButton: React.FC<{ inMenu?: boolean }> = ({ inMenu = false }) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);
  const rowCls = inMenu
    ? 'w-full min-h-[40px] px-2.5 rounded-md !bg-transparent !border-transparent !justify-start'
    : '';

  if (isInstalled) {
    return null;
  }

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={install}
        className={`min-h-[36px] px-2.5 py-1.5 rounded-lg border border-[#cfc4b0] bg-[#f7f4ee] hover:bg-[#ede7dc] text-xs font-medium text-[#1f1b16] inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${rowCls}`}
        aria-label="安装为手机桌面应用"
        title="安装到手机或桌面，支持全屏与离线访问"
      >
        <Download className="w-3.5 h-3.5 text-[#8c2d19]" />
        <span>安装应用</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className={`min-h-[36px] px-2.5 py-1.5 rounded-lg border border-[#cfc4b0] bg-[#f7f4ee] hover:bg-[#ede7dc] text-xs font-medium text-[#1f1b16] inline-flex items-center gap-1 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${rowCls}`}
          aria-label="添加到主屏幕"
        >
          <Download className="w-3.5 h-3.5 text-[#8c2d19]" />
          <span>安装应用</span>
        </button>

        {showIOSGuide && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#1f1b16]/45 p-4"
            onClick={() => setShowIOSGuide(false)}
          >
            <div
              className="w-full max-w-xs rounded-2xl bg-[#fcfaf6] border border-[#cfc4b0] p-5 shadow-xl space-y-3"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-base font-semibold font-editorial text-[#1f1b16]">
                  添加到手机主屏幕
                </h3>
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  className="w-8 h-8 rounded-lg flex items-center justify-center text-[#574e44] hover:bg-[#ede7dc]"
                  aria-label="关闭"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <p className="text-xs leading-relaxed text-[#574e44]">
                1. 点击 Safari 底部工具栏的 <strong className="text-[#1f1b16]">分享</strong> 图标。
                <br />
                2. 向下滑动并点击 <strong className="text-[#1f1b16]">添加到主屏幕</strong>，即可全屏独立运行。
              </p>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="w-full min-h-[40px] rounded-lg bg-[#8c2d19] text-[#fcfaf6] text-xs font-medium cursor-pointer"
              >
                知道了
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
};

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div className="fixed bottom-16 lg:bottom-4 left-3 z-50 inline-flex items-center gap-1.5 rounded-lg bg-[#1f1b16]/90 px-3 py-1.5 text-xs font-medium text-[#fcfaf6] shadow-lg">
      <WifiOff className="w-3.5 h-3.5 text-[#f2c97d]" />
      <span>离线模式 · 正在使用本地缓存舆图</span>
    </div>
  );
};
