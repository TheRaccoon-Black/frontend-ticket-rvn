declare module 'qrcode/lib/browser.js' {
  export default {
    toString(
      text: string,
      opts: {
        type?: 'svg';
        width?: number;
        margin?: number;
        color?: { dark: string; light: string };
        errorCorrectionLevel?: 'L' | 'M' | 'Q' | 'H';
      },
      cb?: (err: unknown, svg: string) => void
    ): string | Promise<string>;
  };
}
