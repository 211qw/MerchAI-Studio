export interface MockupState {
  originalLogo: string | null; // Base64
  currentImage: string | null; // Base64
  history: string[]; // Array of Base64 images
  isGenerating: boolean;
  error: string | null;
}

export enum ProductType {
  TSHIRT = 'T-Shirt',
  HOODIE = 'Hoodie',
  MUG = 'Ceramic Mug',
  TOTE = 'Tote Bag',
  CAP = 'Baseball Cap',
  STICKER = 'Laptop Sticker'
}

export interface GenerationRequest {
  logoBase64: string;
  productType: ProductType;
  customPrompt?: string;
}
