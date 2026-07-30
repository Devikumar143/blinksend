import QRCode from 'qrcode';

export interface QROptions {
  darkColor?: string;
  lightColor?: string;
  margin?: number;
  width?: number;
}

export class QRService {
  static async generateDataURL(text: string, options: QROptions = {}): Promise<string> {
    const opts: QRCode.QRCodeToDataURLOptions = {
      width: options.width || 400,
      margin: options.margin ?? 2,
      color: {
        dark: options.darkColor || '#000000',
        light: options.lightColor || '#ffffff',
      },
    };
    return QRCode.toDataURL(text, opts);
  }

  static async generateSVG(text: string, options: QROptions = {}): Promise<string> {
    const opts: QRCode.QRCodeToStringOptions = {
      type: 'svg',
      margin: options.margin ?? 2,
      color: {
        dark: options.darkColor || '#000000',
        light: options.lightColor || '#ffffff',
      },
    };
    return QRCode.toString(text, opts);
  }
}
