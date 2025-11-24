import React, { useState, useRef, useEffect } from 'react';
import { 
  Upload, 
  Image as ImageIcon, 
  Download, 
  Wand2, 
  History, 
  Layers, 
  Palette,
  ChevronRight,
  RefreshCcw,
  Shirt,
  Coffee,
  ShoppingBag,
  Monitor
} from 'lucide-react';
import { ProductType, MockupState } from './types';
import { generateProductMockup, editMockup } from './services/geminiService';
import { Button } from './components/Button';
import { Spinner } from './components/Spinner';

const App: React.FC = () => {
  const [state, setState] = useState<MockupState>({
    originalLogo: null,
    currentImage: null,
    history: [],
    isGenerating: false,
    error: null,
  });

  const [selectedProduct, setSelectedProduct] = useState<ProductType>(ProductType.TSHIRT);
  const [editPrompt, setEditPrompt] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Handle File Upload
  const handleLogoUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith('image/')) {
      setState(prev => ({ ...prev, error: "Please upload a valid image file." }));
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      const base64 = reader.result as string;
      setState(prev => ({
        ...prev,
        originalLogo: base64,
        currentImage: null, // Reset current image when new logo is uploaded
        history: [],
        error: null
      }));
    };
    reader.readAsDataURL(file);
  };

  // Generate Initial Mockup
  const handleGenerate = async () => {
    if (!state.originalLogo) return;

    setState(prev => ({ ...prev, isGenerating: true, error: null }));

    try {
      const resultImage = await generateProductMockup(state.originalLogo, selectedProduct);
      setState(prev => ({
        ...prev,
        currentImage: resultImage,
        history: [resultImage, ...prev.history],
        isGenerating: false
      }));
    } catch (err: any) {
      setState(prev => ({
        ...prev,
        isGenerating: false,
        error: err.message || "Failed to generate mockup."
      }));
    }
  };

  // Handle AI Edit
  const handleEdit = async () => {
    if (!state.currentImage || !editPrompt.trim()) return;

    setState(prev => ({ ...prev, isGenerating: true, error: null }));

    try {
      const resultImage = await editMockup(state.currentImage, editPrompt);
      setState(prev => ({
        ...prev,
        currentImage: resultImage,
        history: [resultImage, ...prev.history],
        isGenerating: false
      }));
      setEditPrompt(''); // Clear prompt on success
    } catch (err: any) {
      setState(prev => ({
        ...prev,
        isGenerating: false,
        error: err.message || "Failed to edit mockup."
      }));
    }
  };

  // Handle Download
  const handleDownload = () => {
    if (!state.currentImage) return;
    const link = document.createElement('a');
    link.href = state.currentImage;
    link.download = `merchai-mockup-${Date.now()}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Restore from history
  const restoreHistory = (img: string) => {
    setState(prev => ({ ...prev, currentImage: img }));
  };

  const getProductIcon = (type: ProductType) => {
    switch(type) {
      case ProductType.TSHIRT: return <Shirt className="w-4 h-4" />;
      case ProductType.HOODIE: return <Layers className="w-4 h-4" />; // Fallback icon
      case ProductType.MUG: return <Coffee className="w-4 h-4" />;
      case ProductType.TOTE: return <ShoppingBag className="w-4 h-4" />;
      default: return <Monitor className="w-4 h-4" />;
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="bg-indigo-600 p-2 rounded-lg">
              <Wand2 className="w-6 h-6 text-white" />
            </div>
            <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 to-purple-600">
              MerchAI Studio
            </h1>
          </div>
          <div className="flex items-center space-x-4">
             <a href="#" className="text-sm text-slate-500 hover:text-indigo-600">Documentation</a>
             <a href="#" className="text-sm text-slate-500 hover:text-indigo-600">Pricing</a>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 h-full">
          
          {/* Left Sidebar: Setup */}
          <div className="lg:col-span-3 space-y-6">
            
            {/* Step 1: Upload Logo */}
            <section className="bg-white p-5 rounded-xl shadow-sm border border-slate-200">
              <div className="flex items-center space-x-2 mb-4">
                <span className="flex items-center justify-center w-6 h-6 rounded-full bg-indigo-100 text-indigo-600 text-xs font-bold">1</span>
                <h2 className="font-semibold text-slate-800">Upload Logo</h2>
              </div>
              
              <div 
                onClick={() => fileInputRef.current?.click()}
                className="border-2 border-dashed border-slate-300 rounded-lg p-6 flex flex-col items-center justify-center cursor-pointer hover:border-indigo-500 hover:bg-indigo-50 transition-colors group"
              >
                {state.originalLogo ? (
                  <div className="relative w-24 h-24 mb-2">
                    <img src={state.originalLogo} alt="Logo" className="w-full h-full object-contain" />
                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center rounded transition-opacity">
                      <RefreshCcw className="text-white w-6 h-6" />
                    </div>
                  </div>
                ) : (
                  <Upload className="w-8 h-8 text-slate-400 mb-2 group-hover:text-indigo-500" />
                )}
                <p className="text-xs text-slate-500 text-center">
                  {state.originalLogo ? "Click to change" : "PNG, JPG up to 5MB"}
                </p>
              </div>
              <input 
                type="file" 
                ref={fileInputRef} 
                className="hidden" 
                accept="image/*" 
                onChange={handleLogoUpload} 
              />
            </section>

            {/* Step 2: Select Product */}
            <section className="bg-white p-5 rounded-xl shadow-sm border border-slate-200">
               <div className="flex items-center space-x-2 mb-4">
                <span className="flex items-center justify-center w-6 h-6 rounded-full bg-indigo-100 text-indigo-600 text-xs font-bold">2</span>
                <h2 className="font-semibold text-slate-800">Choose Product</h2>
              </div>

              <div className="grid grid-cols-2 gap-3">
                {Object.values(ProductType).map((type) => (
                  <button
                    key={type}
                    onClick={() => setSelectedProduct(type)}
                    className={`flex flex-col items-center justify-center p-3 rounded-lg border text-xs font-medium transition-all ${
                      selectedProduct === type 
                        ? 'border-indigo-600 bg-indigo-50 text-indigo-700 ring-1 ring-indigo-600' 
                        : 'border-slate-200 text-slate-600 hover:border-indigo-300 hover:bg-slate-50'
                    }`}
                  >
                    <div className="mb-2 text-current opacity-80">
                       {getProductIcon(type)}
                    </div>
                    {type}
                  </button>
                ))}
              </div>
            </section>

            {/* Action */}
            <Button 
              onClick={handleGenerate} 
              disabled={!state.originalLogo || state.isGenerating}
              isLoading={state.isGenerating && !state.currentImage} // Only show loading here if it's the initial generation
              className="w-full py-3"
            >
              Generate Mockup
            </Button>
          </div>

          {/* Middle: Preview Area */}
          <div className="lg:col-span-6 flex flex-col">
            <div className="flex-1 bg-white rounded-xl shadow-sm border border-slate-200 p-6 flex flex-col relative overflow-hidden min-h-[500px]">
              
              <div className="flex justify-between items-center mb-4">
                <h2 className="font-semibold text-slate-800 flex items-center">
                  <ImageIcon className="w-4 h-4 mr-2 text-indigo-500" />
                  Live Preview
                </h2>
                {state.currentImage && (
                  <Button variant="secondary" onClick={handleDownload} icon={<Download className="w-4 h-4"/>} className="text-xs px-3 py-1.5">
                    Download
                  </Button>
                )}
              </div>

              <div className="flex-1 flex items-center justify-center bg-slate-100 rounded-lg border border-slate-100 overflow-hidden relative">
                {state.isGenerating && (
                  <div className="absolute inset-0 z-10 bg-white/80 backdrop-blur-sm flex flex-col items-center justify-center">
                    <Spinner className="w-10 h-10 mb-4" />
                    <p className="text-sm font-medium text-slate-600 animate-pulse">
                      {state.currentImage ? "Refining your mockup..." : "Generating your mockup..."}
                    </p>
                    <p className="text-xs text-slate-400 mt-2">Powered by Gemini 2.5</p>
                  </div>
                )}

                {state.currentImage ? (
                  <img 
                    src={state.currentImage} 
                    alt="Generated Mockup" 
                    className="max-w-full max-h-full object-contain shadow-lg"
                  />
                ) : (
                  <div className="text-center p-8">
                     <div className="bg-white w-20 h-20 rounded-full mx-auto flex items-center justify-center shadow-sm mb-4">
                        <Shirt className="w-10 h-10 text-slate-300" />
                     </div>
                     <h3 className="text-slate-900 font-medium mb-1">Ready to Design</h3>
                     <p className="text-slate-500 text-sm max-w-xs mx-auto">
                       Upload your logo and select a product to generate your first realistic mockup.
                     </p>
                  </div>
                )}
              </div>

              {state.error && (
                 <div className="mt-4 p-3 bg-red-50 text-red-600 text-sm rounded-lg border border-red-100 flex items-start">
                    <span className="mr-2">⚠️</span> {state.error}
                 </div>
              )}

            </div>
          </div>

          {/* Right Sidebar: Edit & History */}
          <div className="lg:col-span-3 space-y-6">
            
            {/* AI Editor */}
            <section className="bg-white p-5 rounded-xl shadow-sm border border-slate-200">
              <div className="flex items-center space-x-2 mb-4">
                <div className="bg-gradient-to-r from-pink-500 to-orange-500 p-1 rounded-md">
                  <Wand2 className="w-3 h-3 text-white" />
                </div>
                <h2 className="font-semibold text-slate-800">AI Editor</h2>
              </div>
              
              <p className="text-xs text-slate-500 mb-3">
                Describe changes to apply to the current mockup (e.g., "Add a sunset background", "Make the lighting moody").
              </p>

              <div className="space-y-3">
                <textarea
                  value={editPrompt}
                  onChange={(e) => setEditPrompt(e.target.value)}
                  placeholder="Type your edit instruction..."
                  className="w-full p-3 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 resize-none h-24"
                  disabled={!state.currentImage}
                />
                <Button 
                  onClick={handleEdit} 
                  disabled={!state.currentImage || !editPrompt.trim() || state.isGenerating}
                  className="w-full"
                  variant="secondary"
                >
                   Apply Edit
                </Button>
              </div>
            </section>

            {/* History */}
            {state.history.length > 0 && (
              <section className="bg-white p-5 rounded-xl shadow-sm border border-slate-200 flex-1 overflow-hidden flex flex-col max-h-[400px]">
                <div className="flex items-center space-x-2 mb-4">
                   <History className="w-4 h-4 text-slate-400" />
                   <h2 className="font-semibold text-slate-800 text-sm">History</h2>
                </div>
                
                <div className="overflow-y-auto flex-1 pr-2 space-y-3 scrollbar-thin scrollbar-thumb-slate-200">
                  {state.history.map((img, idx) => (
                    <button 
                      key={idx}
                      onClick={() => restoreHistory(img)}
                      className={`w-full p-2 rounded-lg border flex items-center space-x-3 transition-all group ${
                        state.currentImage === img ? 'border-indigo-500 bg-indigo-50' : 'border-slate-200 hover:border-indigo-300'
                      }`}
                    >
                      <img src={img} alt="History" className="w-12 h-12 rounded object-cover bg-white" />
                      <div className="flex-1 text-left">
                         <div className="text-xs font-medium text-slate-700">Version {state.history.length - idx}</div>
                         <div className="text-[10px] text-slate-400">Click to restore</div>
                      </div>
                      <ChevronRight className={`w-4 h-4 text-slate-400 ${state.currentImage === img ? 'text-indigo-500' : 'group-hover:text-indigo-400'}`} />
                    </button>
                  ))}
                </div>
              </section>
            )}

          </div>
        </div>
      </main>
    </div>
  );
};

export default App;
