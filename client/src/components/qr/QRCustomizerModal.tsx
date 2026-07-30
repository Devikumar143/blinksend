import React, { useState, useRef, useEffect } from 'react';
import { QRCodeCanvas } from 'qrcode.react';
import { Download, Printer, Copy, Check, X, Wifi, Smartphone } from 'lucide-react';
import { FileItem } from '../../types';
import { api } from '../../services/api';

interface QRCustomizerModalProps {
  file: FileItem;
  onClose: () => void;
}

export const QRCustomizerModal: React.FC<QRCustomizerModalProps> = ({ file, onClose }) => {
  const [fgColor, setFgColor] = useState('#09090b');
  const [bgColor, setBgColor] = useState('#ffffff');
  const [copied, setCopied] = useState(false);
  const [hostIp, setHostIp] = useState<string>(window.location.hostname);
  const qrCanvasRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // If running on localhost, query backend for local Wi-Fi IP so mobile devices can reach it
    if (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') {
      api.getHealth().then((res) => {
        if (res.localIp && res.localIp !== 'localhost') {
          setHostIp(res.localIp);
        }
      }).catch(() => {});
    }
  }, []);

  const port = window.location.port ? `:${window.location.port}` : '';
  const protocol = window.location.protocol;
  const shareUrl = `${protocol}//${hostIp}${port}/share/${file.shareId}`;

  const copyLink = () => {
    navigator.clipboard.writeText(shareUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const downloadPNG = () => {
    const canvas = qrCanvasRef.current?.querySelector('canvas');
    if (canvas) {
      const url = canvas.toDataURL('image/png');
      const a = document.createElement('a');
      a.href = url;
      a.download = `QR_${file.shareId}.png`;
      a.click();
    }
  };

  const printQR = () => {
    const windowContent = `
      <!DOCTYPE html>
      <html>
        <head><title>QR - ${file.originalName}</title></head>
        <body style="display:flex; flex-direction:column; align-items:center; justify-content:center; height:100vh; font-family:sans-serif; text-align:center;">
          <h3 style="margin-bottom:10px;">${file.originalName}</h3>
          <div style="padding:16px; border:1px solid #eee; border-radius:12px;">
            ${qrCanvasRef.current?.innerHTML || ''}
          </div>
          <p style="margin-top:10px; font-size:12px; color:#666;">${shareUrl}</p>
          <script>window.print(); window.close();</script>
        </body>
      </html>
    `;
    const printWin = window.open('', '', 'width=500,height=500');
    if (printWin) {
      printWin.document.write(windowContent);
      printWin.document.close();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-zinc-950/75 backdrop-blur-sm animate-fadeIn">
      <div className="glass-panel w-full max-w-lg rounded-2xl p-6 shadow-xl border border-zinc-800 relative overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-zinc-800">
          <div>
            <h3 className="text-base font-bold text-zinc-100">QR Code Studio</h3>
            <div className="flex items-center gap-1.5 text-[11px] text-emerald-400 mt-0.5">
              <Wifi className="w-3 h-3" />
              <span>Mobile Wi-Fi Ready ({hostIp})</span>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 text-zinc-400 hover:text-zinc-100 rounded-lg hover:bg-zinc-800 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content Layout */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mt-5">
          {/* QR Display Card */}
          <div className="flex flex-col items-center justify-center p-5 bg-zinc-900/60 rounded-xl border border-zinc-800/80">
            <div
              ref={qrCanvasRef}
              className="p-3 rounded-xl shadow-sm transition-all"
              style={{ backgroundColor: bgColor }}
            >
              <QRCodeCanvas
                value={shareUrl}
                size={180}
                fgColor={fgColor}
                bgColor={bgColor}
                includeMargin={true}
              />
            </div>
            <div className="mt-3 text-center">
              <div className="text-xs font-semibold text-zinc-200 truncate max-w-[160px]">
                {file.originalName}
              </div>
              <div className="text-[11px] text-zinc-500 font-mono mt-0.5">{file.shareId}</div>
            </div>
          </div>

          {/* Controls & Host Customizer */}
          <div className="space-y-4 text-xs">
            <div>
              <label className="text-[11px] font-medium text-zinc-400 block mb-1">Host IP (For Mobile Scanning)</label>
              <input
                type="text"
                value={hostIp}
                onChange={(e) => setHostIp(e.target.value)}
                className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-2.5 py-1.5 text-xs text-zinc-200 font-mono focus:outline-none"
                placeholder="e.g. 192.168.1.5"
              />
            </div>

            <div>
              <label className="text-[11px] font-medium text-zinc-400 block mb-1">Foreground Color</label>
              <div className="flex items-center gap-2 bg-zinc-900 p-1.5 rounded-lg border border-zinc-800">
                <input
                  type="color"
                  value={fgColor}
                  onChange={(e) => setFgColor(e.target.value)}
                  className="w-6 h-6 rounded cursor-pointer bg-transparent border-0"
                />
                <span className="font-mono text-zinc-300">{fgColor}</span>
              </div>
            </div>

            <div>
              <label className="text-[11px] font-medium text-zinc-400 block mb-1">Background Color</label>
              <div className="flex items-center gap-2 bg-zinc-900 p-1.5 rounded-lg border border-zinc-800">
                <input
                  type="color"
                  value={bgColor}
                  onChange={(e) => setBgColor(e.target.value)}
                  className="w-6 h-6 rounded cursor-pointer bg-transparent border-0"
                />
                <span className="font-mono text-zinc-300">{bgColor}</span>
              </div>
            </div>

            {/* Share URL copy */}
            <div>
              <label className="text-[11px] font-medium text-zinc-400 block mb-1">Generated QR URL</label>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  readOnly
                  value={shareUrl}
                  className="flex-1 bg-zinc-900 border border-zinc-800 rounded-lg px-2 py-1.5 text-[10px] font-mono text-zinc-300 focus:outline-none truncate"
                />
                <button
                  onClick={copyLink}
                  className="px-2.5 py-1.5 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 font-semibold rounded-lg flex items-center gap-1"
                >
                  {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center justify-end gap-2 mt-6 pt-4 border-t border-zinc-800">
          <button
            onClick={printQR}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-zinc-900 hover:bg-zinc-800 text-zinc-300 text-xs font-semibold rounded-lg border border-zinc-800"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Print</span>
          </button>
          <button
            onClick={downloadPNG}
            className="flex items-center gap-1.5 px-4 py-1.5 bg-zinc-100 text-zinc-900 hover:bg-white text-xs font-semibold rounded-lg shadow-sm"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Download PNG</span>
          </button>
        </div>
      </div>
    </div>
  );
};
