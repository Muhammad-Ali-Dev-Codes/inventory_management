declare namespace NodeJS {
  interface ProcessEnv {
    NEXT_PUBLIC_SUPABASE_URL: string;
    NEXT_PUBLIC_SUPABASE_ANON_KEY: string;
    NEXT_PUBLIC_APP_NAME: string;
  }
}

interface BarcodeDetectorOptions {
  formats: string[]
}

interface DetectedBarcodeValue {
  rawValue: string
  format: string
  boundingBox?: DOMRectReadOnly
  cornerPoints?: { x: number; y: number }[]
}

declare class BarcodeDetector {
  constructor(options?: BarcodeDetectorOptions)
  static getSupportedFormats(): Promise<string[]>
  detect(image: HTMLVideoElement | HTMLCanvasElement | ImageBitmap): Promise<DetectedBarcodeValue[]>
}
