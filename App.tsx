import React, { useState, useCallback } from 'react';
import { Header } from './components/Header';
import { ImageUploader } from './components/ImageUploader';
import { GeneratedImages } from './components/GeneratedImages';
import { LoadingSpinner } from './components/LoadingSpinner';
import { ImageEditorModal } from './components/ImageEditorModal';
import { SCENE_PROMPTS, BACKGROUND_OPTIONS, ANGLES } from './constants';
import { generateMockup } from './services/geminiService';
import { FileIcon, SettingsIcon, SparklesIcon } from './components/Icons';
import { StyleReferenceUploader } from './components/StyleReferenceUploader';

// Declare JSZip for TypeScript since it's loaded from a CDN
declare var JSZip: any;

const App: React.FC = () => {
  const [originalImage, setOriginalImage] = useState<File | null>(null);
  const [originalImagePreview, setOriginalImagePreview] = useState<string | null>(null);
  const [generatedImages, setGeneratedImages] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isDownloading, setIsDownloading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  // Customization state
  const [numImages, setNumImages] = useState<number>(4);
  const [productCategory, setProductCategory] = useState<string>('generic');
  const [productReplacement, setProductReplacement] = useState<boolean>(true);
  const [background, setBackground] = useState<string>('automatic');
  const [styleReferenceImage, setStyleReferenceImage] = useState<File | null>(null);
  const [styleReferencePreview, setStyleReferencePreview] = useState<string | null>(null);
  const [selectedAngles, setSelectedAngles] = useState<{ [key: string]: boolean }>({
    front: true,
    side: true,
    'top-down': true,
    '3-4-view': true,
  });
  
  // Editing state
  const [editingImage, setEditingImage] = useState<{ index: number; src: string } | null>(null);

  const handleImageSelect = (file: File | null) => {
    if (file) {
      setOriginalImage(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setOriginalImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
      setError(null);
    } else {
      setOriginalImage(null);
      setOriginalImagePreview(null);
    }
  };
  
  const handleStyleReferenceSelect = (file: File | null) => {
    if (file) {
      setStyleReferenceImage(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setStyleReferencePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    } else {
      setStyleReferenceImage(null);
      setStyleReferencePreview(null);
    }
  };
  
  const handleAngleChange = (angleKey: string) => {
    setSelectedAngles(prev => {
      const newAngles = { ...prev, [angleKey]: !prev[angleKey] };
      // Ensure at least one angle is always selected
      const anySelected = Object.values(newAngles).some(isSelected => isSelected);
      if (!anySelected) {
        return prev; // Do not allow unchecking the last angle
      }
      return newAngles;
    });
  };

  const generateDynamicPrompts = useCallback((category: string, backgroundStyle: string, count: number, useReplacement: boolean, activeAngleKeys: string[]): string[] => {
    let sceneSource: string[];
    if (backgroundStyle !== 'automatic' && BACKGROUND_OPTIONS[backgroundStyle]) {
      sceneSource = [BACKGROUND_OPTIONS[backgroundStyle].prompt];
    } else {
      sceneSource = SCENE_PROMPTS[category as keyof typeof SCENE_PROMPTS] || SCENE_PROMPTS.generic;
    }
  
    const prefix = useReplacement
      ? "Realistically integrate the product into the scene, potentially replacing a placeholder object. The product should be placed "
      : "Place the product ";
      
    const anglePrompts: { [key: string]: string } = {
        'front': 'from a front view, ',
        'side': 'from a side view, ',
        'top-down': 'from a top-down perspective, ',
        '3-4-view': 'from a three-quarter view, ',
    };

    const prompts: string[] = [];
    if (activeAngleKeys.length === 0) return prompts;

    for (let i = 0; i < count; i++) {
      const randomScene = sceneSource[Math.floor(Math.random() * sceneSource.length)];
      const angleKey = activeAngleKeys[i % activeAngleKeys.length];
      const angleText = anglePrompts[angleKey] || '';
      prompts.push(`${prefix}${angleText}${randomScene}`);
    }
    
    return prompts;
  }, []);

  const handleGenerate = useCallback(async () => {
    if (!originalImage || !originalImagePreview) {
      setError("Please upload an image first.");
      return;
    }
    
    const activeAngleKeys = Object.keys(selectedAngles).filter(key => selectedAngles[key]);
    if (activeAngleKeys.length === 0) {
      setError("Please select at least one angle.");
      return;
    }

    setIsLoading(true);
    setError(null);
    setGeneratedImages([]);

    try {
      const base64Data = originalImagePreview.split(',')[1];
      const mimeType = originalImage.type;
      
      const styleRefBase64 = styleReferencePreview ? styleReferencePreview.split(',')[1] : undefined;
      const styleRefMimeType = styleReferenceImage ? styleReferenceImage.type : undefined;

      const dynamicPrompts = generateDynamicPrompts(productCategory, background, numImages, productReplacement, activeAngleKeys);
      const generationPromises = dynamicPrompts.map(prompt => 
        generateMockup(base64Data, mimeType, prompt, styleRefBase64, styleRefMimeType)
      );
      const results = await Promise.all(generationPromises);
      const successfulResults = results.filter((r): r is string => r !== null);
      
      if (successfulResults.length === 0) {
        setError("Sorry, we couldn't generate any mockups. Please try another image or adjust the settings.");
      } else {
        setGeneratedImages(successfulResults);
      }
    } catch (err) {
      console.error(err);
      setError("An unexpected error occurred. Please check the console and try again.");
    } finally {
      setIsLoading(false);
    }
  }, [originalImage, originalImagePreview, generateDynamicPrompts, productCategory, numImages, background, productReplacement, styleReferenceImage, styleReferencePreview, selectedAngles]);
  
  const handleDownloadAll = async () => {
    if (generatedImages.length === 0) return;
    setIsDownloading(true);
    try {
      const zip = new JSZip();
      const imagePromises = generatedImages.map(async (base64Url, index) => {
        const response = await fetch(base64Url);
        const blob = await response.blob();
        zip.file(`mockup-${index + 1}.png`, blob);
      });
      await Promise.all(imagePromises);
      const content = await zip.generateAsync({ type: "blob" });
      const link = document.createElement('a');
      link.href = URL.createObjectURL(content);
      link.download = "mockups.zip";
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(link.href);
    } catch (err) {
      console.error("Error creating zip file", err);
      setError("Could not create zip file.");
    } finally {
      setIsDownloading(false);
    }
  };

  const startOver = () => {
    setGeneratedImages([]);
    setOriginalImage(null);
    setOriginalImagePreview(null);
    setError(null);
  };

  const handleEditImage = (index: number) => {
    setEditingImage({ index, src: generatedImages[index] });
  };

  const handleSaveEdit = (editedImage: string) => {
    if (editingImage !== null) {
      const updatedImages = [...generatedImages];
      updatedImages[editingImage.index] = editedImage;
      setGeneratedImages(updatedImages);
    }
    setEditingImage(null);
  };

  const handleCloseEditor = () => {
    setEditingImage(null);
  };

  return (
    <div className="bg-slate-900 text-slate-200 min-h-screen font-sans">
      <Header />
      <main className="container mx-auto px-4 py-8 md:py-12">
        {isLoading ? (
          <LoadingSpinner />
        ) : generatedImages.length > 0 ? (
          <>
            <GeneratedImages 
              images={generatedImages} 
              onDownloadAll={handleDownloadAll}
              isDownloading={isDownloading}
              onStartOver={startOver}
              onEdit={handleEditImage}
            />
            {editingImage && (
              <ImageEditorModal
                imageSrc={editingImage.src}
                onSave={handleSaveEdit}
                onClose={handleCloseEditor}
              />
            )}
          </>
        ) : (
          <div className="max-w-3xl mx-auto">
            <div className="text-center mb-10">
              <h1 className="text-4xl md:text-5xl font-bold text-white">Generate Your Product Mockups</h1>
              <p className="mt-4 text-lg text-slate-400">Create stunning mockups in just two simple steps.</p>
            </div>
            
            {error && <div className="bg-red-900/50 border border-red-700 text-red-300 px-4 py-3 rounded-lg text-center mb-6">{error}</div>}

            {/* Step 1: Upload */}
            <div className="bg-slate-800 rounded-xl shadow-2xl p-6 md:p-8">
              <div className="flex border-b border-slate-700 mb-6">
                  <div className="flex items-center gap-3 border-b-2 border-sky-500 pb-3 text-white">
                      <FileIcon className="w-5 h-5" />
                      <span className="font-semibold">1. Upload Image</span>
                  </div>
                   <div className="flex items-center gap-3 pb-3 text-slate-400 ml-6">
                      <SettingsIcon className="w-5 h-5" />
                      <span className="font-semibold">2. Customize</span>
                  </div>
              </div>
              <ImageUploader onImageSelect={handleImageSelect} previewUrl={originalImagePreview} />
            </div>

            {/* Step 2: Customize */}
            <div className="bg-slate-800 rounded-xl shadow-2xl p-6 md:p-8 mt-8">
               <div className="flex border-b border-slate-700 mb-6">
                  <div className="flex items-center gap-3 pb-3 text-slate-400">
                      <FileIcon className="w-5 h-5" />
                      <span className="font-semibold">1. Upload Image</span>
                  </div>
                   <div className="flex items-center gap-3 border-b-2 border-sky-500 pb-3 text-white ml-6">
                      <SettingsIcon className="w-5 h-5" />
                      <span className="font-semibold">2. Customize</span>
                  </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Number of Images */}
                <div>
                  <label htmlFor="numImages" className="block text-sm font-medium text-slate-300 mb-2">Number of Images</label>
                  <input id="numImages" type="number" min="1" max="8" value={numImages} onChange={e => setNumImages(Math.max(1, Math.min(8, parseInt(e.target.value, 10))))} className="w-full bg-slate-900 border border-slate-700 text-white text-sm rounded-lg focus:ring-sky-500 focus:border-sky-500 p-2.5" />
                </div>

                {/* Background Style */}
                <div>
                  <label htmlFor="background" className="block text-sm font-medium text-slate-300 mb-2">Background Style</label>
                  <select id="background" value={background} onChange={e => setBackground(e.target.value)} className="w-full bg-slate-900 border border-slate-700 text-white text-sm rounded-lg focus:ring-sky-500 focus:border-sky-500 p-2.5">
                    <option value="automatic">Automatic</option>
                    {Object.entries(BACKGROUND_OPTIONS).map(([key, { name }]) => (
                      <option key={key} value={key}>{name}</option>
                    ))}
                  </select>
                </div>

                {/* Product Category */}
                <div className="md:col-span-2">
                  <label htmlFor="category" className="block text-sm font-medium text-slate-300 mb-2">Product Category</label>
                  <select id="category" value={productCategory} onChange={e => setProductCategory(e.target.value)} className="w-full bg-slate-900 border border-slate-700 text-white text-sm rounded-lg focus:ring-sky-500 focus:border-sky-500 p-2.5">
                    <option value="generic">Generic Product</option>
                    <option value="car">Car</option>
                    <option value="drink-food">Drink / Food</option>
                    <option value="clothing">Clothing</option>
                    <option value="person">Person</option>
                    <option value="jewelry">Jewelry</option>
                    <option value="cosmetics">Cosmetics</option>
                    <option value="electronics">Electronics</option>
                    <option value="furniture">Furniture</option>
                  </select>
                   {background !== 'automatic' && (
                    <p className="text-xs text-slate-500 mt-2">Note: Category scenes are overridden by the selected background style.</p>
                  )}
                </div>

                {/* Angles */}
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-slate-300 mb-2">Angles</label>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    {Object.entries(ANGLES).map(([key, name]) => (
                      <label key={key} htmlFor={`angle-${key}`} className={`flex items-center space-x-2 cursor-pointer bg-slate-900 border border-slate-700 rounded-lg p-3 transition-colors hover:bg-slate-700/50 ${selectedAngles[key] ? 'bg-sky-500/20 border-sky-500' : ''}`}>
                        <input
                          id={`angle-${key}`}
                          type="checkbox"
                          checked={selectedAngles[key] || false}
                          onChange={() => handleAngleChange(key)}
                          className="w-4 h-4 text-sky-500 bg-slate-700 border-slate-600 rounded focus:ring-sky-500 focus:ring-offset-slate-800"
                        />
                        <span className="text-sm font-medium text-slate-300">{name}</span>
                      </label>
                    ))}
                  </div>
                </div>

                {/* Style Reference Uploader */}
                <div className="md:col-span-2">
                  <StyleReferenceUploader
                    onImageSelect={handleStyleReferenceSelect}
                    previewUrl={styleReferencePreview}
                  />
                </div>

                {/* Product Replacement */}
                <div className="md:col-span-2">
                    <label htmlFor="productReplacement" className="flex items-center space-x-3 cursor-pointer p-1">
                      <input
                        id="productReplacement"
                        type="checkbox"
                        checked={productReplacement}
                        onChange={(e) => setProductReplacement(e.target.checked)}
                        className="w-4 h-4 text-sky-500 bg-slate-700 border-slate-600 rounded focus:ring-sky-500 focus:ring-2 focus:ring-offset-2 focus:ring-offset-slate-800"
                      />
                      <span className="text-sm font-medium text-slate-300">Smart Product Replacement</span>
                    </label>
                    <p className="text-xs text-slate-500 mt-1 pl-1">Allows the AI to intelligently integrate your product, potentially replacing placeholder items in the scene.</p>
                </div>

              </div>
              <button
                onClick={handleGenerate}
                disabled={isLoading || !originalImage}
                className="w-full mt-8 bg-sky-500 hover:bg-sky-600 text-white font-bold py-3 px-4 rounded-lg transition-all duration-300 disabled:bg-slate-700 disabled:cursor-not-allowed flex items-center justify-center shadow-lg hover:shadow-sky-500/50"
              >
                  <SparklesIcon className="w-5 h-5 mr-2" />
                  Generate Mockups
              </button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default App;
