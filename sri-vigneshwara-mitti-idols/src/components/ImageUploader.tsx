import React, { useState } from 'react';
import { Upload, Trash2, Image as ImageIcon, Loader2, Plus, Star } from 'lucide-react';
import { processImageFile } from '../utils/imageUtils';

interface ImageUploaderProps {
  images: string[];
  onChange: (images: string[]) => void;
  multiple?: boolean;
  label?: string;
}

export const ImageUploader: React.FC<ImageUploaderProps> = ({
  images,
  onChange,
  multiple = true,
  label = 'Product Images',
}) => {
  const [isProcessing, setIsProcessing] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleFiles = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setIsProcessing(true);
    setErrorMsg('');

    try {
      const newUrls: string[] = [];
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        if (!file.type.startsWith('image/')) continue;
        const dataUrl = await processImageFile(file, 1000, 1000, 0.85);
        newUrls.push(dataUrl);
      }

      if (newUrls.length > 0) {
        if (multiple) {
          // Filter out default empty strings
          const cleanExisting = images.filter((img) => img && img.trim().length > 0);
          onChange([...cleanExisting, ...newUrls]);
        } else {
          onChange([newUrls[0]]);
        }
      }
    } catch (err: any) {
      console.error('Failed to upload file:', err);
      setErrorMsg(err.message || 'Could not process selected image file');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleRemove = (indexToRemove: number) => {
    const updated = images.filter((_, idx) => idx !== indexToRemove);
    onChange(updated);
  };

  const setPrimary = (index: number) => {
    if (index === 0 || index >= images.length) return;
    const item = images[index];
    const rest = images.filter((_, idx) => idx !== index);
    onChange([item, ...rest]);
  };

  const validImages = images.filter((img) => img && img.trim().length > 0);

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <label className="block font-bold text-amber-950 text-xs">{label} *</label>
        {validImages.length > 0 && (
          <span className="text-[11px] text-amber-800 font-medium">
            {validImages.length} {validImages.length === 1 ? 'image' : 'images'} selected
          </span>
        )}
      </div>

      {errorMsg && (
        <p className="text-xs text-red-600 bg-red-50 p-2 rounded-lg border border-red-200">
          {errorMsg}
        </p>
      )}

      {/* Uploaded Gallery Grid */}
      {validImages.length > 0 && (
        <div className="grid grid-cols-3 sm:grid-cols-4 gap-3 mb-2">
          {validImages.map((imgUrl, idx) => (
            <div
              key={idx}
              className="relative group rounded-xl overflow-hidden border border-amber-200 bg-stone-100 aspect-square shadow-xs"
            >
             <img
  src={imgUrl}
  alt={`Uploaded ${idx + 1}`}
  loading="lazy"
  className="w-full h-full object-cover"
  onError={(e) => {
    e.currentTarget.style.display = "none";
  }}
/>

              {/* Primary Image Badge */}
              {idx === 0 && multiple && (
                <span className="absolute top-1.5 left-1.5 bg-amber-800/90 text-amber-50 text-[9px] font-bold px-1.5 py-0.5 rounded-md flex items-center gap-1 backdrop-blur-xs">
                  <Star className="w-2.5 h-2.5 fill-amber-300 text-amber-300" />
                  Primary
                </span>
              )}

              {/* Actions Overlay */}
              <div className="absolute inset-0 bg-stone-900/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2 p-1">
                {multiple && idx !== 0 && (
                  <button
                    type="button"
                    onClick={() => setPrimary(idx)}
                    title="Set as Main Image"
                    className="p-1.5 bg-amber-700 hover:bg-amber-800 text-white rounded-lg transition-transform active:scale-95"
                  >
                    <Star className="w-3.5 h-3.5" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => handleRemove(idx)}
                  title="Remove image"
                  className="p-1.5 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-transform active:scale-95"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}

          {/* Add More Tile */}
          {multiple && (
            <label className="border-2 border-dashed border-amber-300 hover:border-amber-500 bg-amber-50/50 hover:bg-amber-100/60 rounded-xl flex flex-col items-center justify-center cursor-pointer aspect-square transition-colors text-amber-800">
              <Plus className="w-5 h-5 mb-1" />
              <span className="text-[10px] font-bold">Add More</span>
              <input
                type="file"
                accept="image/*"
                multiple
                onChange={(e) => handleFiles(e.target.files)}
                className="hidden"
                disabled={isProcessing}
              />
            </label>
          )}
        </div>
      )}

      {/* Main Upload Dropzone (if no images uploaded or single mode) */}
      {(validImages.length === 0 || !multiple) && (
        <label className="border-2 border-dashed border-amber-300 hover:border-amber-500 bg-amber-50/40 hover:bg-amber-100/50 rounded-2xl p-5 flex flex-col items-center justify-center cursor-pointer transition-colors text-center group relative">
          <input
            type="file"
            accept="image/*"
            multiple={multiple}
            onChange={(e) => handleFiles(e.target.files)}
            className="hidden"
            disabled={isProcessing}
          />

          {isProcessing ? (
            <div className="flex flex-col items-center py-2 space-y-2">
              <Loader2 className="w-7 h-7 text-amber-800 animate-spin" />
              <span className="text-xs font-bold text-amber-900">
                Optimizing & Converting File...
              </span>
            </div>
          ) : (
            <div className="flex flex-col items-center space-y-2">
              <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center group-hover:scale-105 transition-transform">
                <Upload className="w-5 h-5" />
              </div>
              <div>
                <span className="text-xs font-bold text-amber-950 block">
                  Click to select image file from computer
                </span>
                <span className="text-[11px] text-amber-800/80 block mt-0.5">
                  Supports JPG, PNG, WEBP (Auto-optimized for store fast display)
                </span>
              </div>
            </div>
          )}
        </label>
      )}
    </div>
  );
};
