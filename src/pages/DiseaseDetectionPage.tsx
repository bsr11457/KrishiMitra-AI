import React, { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  AlertCircle,
  Camera,
  CheckCircle2,
  FileImage,
  HelpCircle,
  Loader2,
  ShieldAlert,
  Sparkles,
  Trash2,
  Upload,
} from 'lucide-react';
import { useApp } from '../context/AppContext.tsx';
import { api } from '../services/api.ts';
import type { DiseaseScanResult } from '../types/index.ts';

const CROP_OPTIONS = [
  'Tomato',
  'Rice',
  'Wheat',
  'Cotton',
  'Maize',
  'Chilli',
  'Groundnut',
  'Sugarcane',
  'Soybean',
  'Potato',
  'Onion',
];

const ALLOWED_TYPES = new Set(['image/jpeg', 'image/jpg', 'image/png', 'image/webp']);
const MAX_BYTES = 12 * 1024 * 1024;

function isSupportedImageFile(file: File): boolean {
  if (file.type && ALLOWED_TYPES.has(file.type.toLowerCase())) {
    return true;
  }
  return /\.(jpe?g|png|webp)$/i.test(file.name);
}

function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('Unable to read image file.'));
      }
    };
    reader.onerror = () => reject(new Error('Unable to read image file.'));
    reader.readAsDataURL(file);
  });
}

async function compressLeafToDataUrl(file: File): Promise<string> {
  const sourceDataUrl = await fileToDataUrl(file);
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const maxDim = 768;
      let { width, height } = img;
      if (width > maxDim || height > maxDim) {
        if (width >= height) {
          height = Math.round((height * maxDim) / width);
          width = maxDim;
        } else {
          width = Math.round((width * maxDim) / height);
          height = maxDim;
        }
      }
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        resolve(sourceDataUrl);
        return;
      }
      ctx.drawImage(img, 0, 0, width, height);
      try {
        const jpegDataUrl = canvas.toDataURL('image/jpeg', 0.78);
        resolve(jpegDataUrl);
      } catch {
        resolve(sourceDataUrl);
      }
    };
    img.onerror = () => {
      if (/^data:image\/(jpeg|png|webp);base64,/i.test(sourceDataUrl)) {
        resolve(sourceDataUrl);
      } else {
        reject(new Error('Unsupported or unreadable image format. Please choose a JPEG, PNG, or WebP photo.'));
      }
    };
    img.src = sourceDataUrl;
  });
}

export function DiseaseDetectionPage() {
  const { user, language, t, refreshUserRecords } = useApp();
  const [searchParams] = useSearchParams();

  const [selectedCrop, setSelectedCrop] = useState(searchParams.get('crop') || 'Tomato');
  const [imageBase64, setImageBase64] = useState<string | null>(null);
  const [sampleImageName, setSampleImageName] = useState<string | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<DiseaseScanResult | null>(null);
  const [savedNotice, setSavedNotice] = useState(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  useEffect(() => {
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
      }
      if (previewUrl && previewUrl.startsWith('blob:')) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    setCameraActive(false);
  };

  const startCamera = async () => {
    setCameraError(null);
    setError(null);
    if (!navigator.mediaDevices?.getUserMedia) {
      setCameraError('Live camera is unavailable in this browser. Please upload a leaf photo.');
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' },
        audio: false,
      });
      streamRef.current = stream;
      setCameraActive(true);
      requestAnimationFrame(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      });
    } catch {
      setCameraError('Camera permission denied or unavailable. Use Gallery Upload instead.');
    }
  };

  const captureFromCamera = () => {
    const video = videoRef.current;
    if (!video) return;
    const maxDim = 768;
    let width = video.videoWidth || 768;
    let height = video.videoHeight || 576;
    if (width > maxDim || height > maxDim) {
      if (width >= height) {
        height = Math.round((height * maxDim) / width);
        width = maxDim;
      } else {
        width = Math.round((width * maxDim) / height);
        height = maxDim;
      }
    }
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    const jpegDataUrl = canvas.toDataURL('image/jpeg', 0.8);
    if (previewUrl && previewUrl.startsWith('blob:')) URL.revokeObjectURL(previewUrl);
    setImageBase64(jpegDataUrl);
    setSampleImageName(null);
    setPreviewUrl(jpegDataUrl);
    setResult(null);
    setError(null);
    stopCamera();
  };

  const handleFilePick = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);
    setResult(null);

    if (!isSupportedImageFile(file)) {
      setError('Unsupported file type. Please choose a JPEG, PNG, or WebP image.');
      return;
    }
    if (file.size > MAX_BYTES) {
      setError('Image is larger than 12 MB. Please select a smaller photograph.');
      return;
    }

    try {
      const compressedDataUrl = await compressLeafToDataUrl(file);
      if (previewUrl && previewUrl.startsWith('blob:')) {
        URL.revokeObjectURL(previewUrl);
      }
      setImageBase64(compressedDataUrl);
      setSampleImageName(null);
      setPreviewUrl(compressedDataUrl);
      stopCamera();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to process the selected image.');
    }
  };

  const loadSampleLeaf = () => {
    const sampleName = 'sample_leaf_blight_1796812833543.jpg';
    if (previewUrl && previewUrl.startsWith('blob:')) URL.revokeObjectURL(previewUrl);
    setImageBase64(null);
    setSampleImageName(sampleName);
    setPreviewUrl(`/src/assets/images/${sampleName}`);
    setSelectedCrop('Tomato');
    setResult(null);
    setError(null);
    stopCamera();
  };

  const clearSelection = () => {
    if (previewUrl && previewUrl.startsWith('blob:')) URL.revokeObjectURL(previewUrl);
    setImageBase64(null);
    setSampleImageName(null);
    setPreviewUrl(null);
    setResult(null);
    setError(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleAnalyze = async () => {
    if (!imageBase64 && !sampleImageName) {
      setError('Please capture, upload, or load a sample plant leaf image first.');
      return;
    }

    setAnalyzing(true);
    setError(null);
    setSavedNotice(false);
    try {
      const res = imageBase64
        ? await api.predictDiseaseBase64({
            cropName: selectedCrop,
            imageBase64,
            language,
          })
        : await api.predictDiseaseSample({
            cropName: selectedCrop,
            sampleImageName: sampleImageName!,
            language,
          });
      setResult(res.result);
      setSavedNotice(res.savedToHistory);
      if (res.savedToHistory) {
        void refreshUserRecords();
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to analyze the image right now.');
    } finally {
      setAnalyzing(false);
    }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      {/* Left Capture & Upload Panel */}
      <div className="space-y-5 lg:col-span-5">
        <div className="rounded-2xl border border-[#DCE4D5] bg-white p-6 space-y-5">
          <div>
            <h2 className="font-display text-xl font-bold text-[#142419]">{t.disease.title}</h2>
            <p className="mt-1 text-xs leading-relaxed text-[#4A5D50]">{t.disease.subtitle}</p>
          </div>

          {!user && (
            <div className="rounded-xl bg-[#F1F5EC] px-4 py-3 text-xs text-[#354B3C]">
              {t.disease.guestHint}
            </div>
          )}

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-[#354B3C]">
              {t.disease.selectCrop}
            </label>
            <select
              value={selectedCrop}
              onChange={(e) => setSelectedCrop(e.target.value)}
              className="h-11 w-full rounded-xl border border-[#DCE4D5] bg-[#F8FAF5] px-3.5 text-sm font-medium focus:border-[#166534] focus:bg-white focus:outline-none"
            >
              {CROP_OPTIONS.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          {/* Camera / Upload Controls */}
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => void (cameraActive ? stopCamera() : startCamera())}
              className="flex h-11 items-center justify-center gap-2 rounded-xl border border-[#166534] bg-[#F1F5EC] px-3 text-xs font-semibold text-[#166534] hover:bg-[#E2ECDA] whitespace-nowrap"
            >
              <Camera className="h-4 w-4 shrink-0" />
              <span>{cameraActive ? 'Close Camera' : t.disease.takePhoto}</span>
            </button>

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="flex h-11 items-center justify-center gap-2 rounded-xl border border-[#DCE4D5] bg-white px-3 text-xs font-semibold text-[#142419] hover:bg-[#F8FAF5] whitespace-nowrap"
            >
              <Upload className="h-4 w-4 shrink-0" />
              <span>{t.disease.uploadImage}</span>
            </button>
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={handleFilePick}
            className="hidden"
          />

          <button
            type="button"
            onClick={loadSampleLeaf}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-[#166534]/40 py-2.5 text-xs font-semibold text-[#166534] hover:bg-[#F8FAF5]"
          >
            <FileImage className="h-4 w-4 shrink-0" />
            <span>{t.disease.trySample}</span>
          </button>

          {cameraError && (
            <p className="rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs text-amber-800">
              {cameraError}
            </p>
          )}

          {/* Live Camera Stream */}
          {cameraActive && (
            <div className="overflow-hidden rounded-xl border border-[#DCE4D5] bg-black">
              <video ref={videoRef} autoPlay playsInline muted className="aspect-[4/3] w-full object-cover" />
              <div className="flex justify-center bg-[#142419] p-3">
                <button
                  type="button"
                  onClick={captureFromCamera}
                  className="rounded-xl bg-[#22C55E] px-5 py-2 text-xs font-bold text-[#142419]"
                >
                  Capture Leaf Photo
                </button>
              </div>
            </div>
          )}

          {/* Preview Box */}
          {previewUrl && !cameraActive && (
            <div className="space-y-3">
              <div className="relative overflow-hidden rounded-xl border border-[#DCE4D5] bg-[#F8FAF5]">
                <img
                  src={previewUrl}
                  alt="Selected plant leaf preview"
                  referrerPolicy="no-referrer"
                  className="aspect-[4/3] w-full object-cover"
                />
                <button
                  type="button"
                  onClick={clearSelection}
                  aria-label={t.disease.clearPhoto}
                  className="absolute right-2.5 top-2.5 flex h-9 w-9 items-center justify-center rounded-lg bg-black/65 text-white hover:bg-black/80"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}

          {error && (
            <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-3.5 py-3 text-xs text-red-700">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <button
            type="button"
            disabled={analyzing || (!imageBase64 && !sampleImageName)}
            onClick={() => void handleAnalyze()}
            className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#166534] px-5 text-sm font-bold text-white transition-colors hover:bg-[#14532D] disabled:opacity-45"
          >
            {analyzing ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>{t.disease.analyzing}</span>
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4" />
                <span>{t.disease.analyzeBtn}</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Right Screening Output Panel */}
      <div className="lg:col-span-7">
        {analyzing ? (
          <div className="flex min-h-[420px] flex-col items-center justify-center rounded-2xl border border-[#DCE4D5] bg-white p-8 text-center">
            <Loader2 className="h-10 w-10 animate-spin text-[#166534]" />
            <h3 className="mt-4 font-display text-lg font-bold text-[#142419]">
              {t.disease.analyzing}
            </h3>
            <p className="mt-2 max-w-sm text-xs leading-relaxed text-[#4A5D50]">
              Inspecting leaf clarity, spot patterns, and preparing safe guidance in your selected
              language. Usually completes in a few seconds.
            </p>
          </div>
        ) : !result ? (
          <div className="flex min-h-[420px] flex-col items-center justify-center rounded-2xl border border-[#DCE4D5] bg-white p-8 text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#F1F5EC] text-[#166534]">
              <Camera className="h-7 w-7" />
            </div>
            <h3 className="mt-4 font-display text-lg font-bold text-[#142419]">
              Ready for Plant Health Screening
            </h3>
            <p className="mt-2 max-w-md text-sm leading-relaxed text-[#4A5D50]">
              Take a crisp, well-lit close-up photo of one leaf or try the sample tomato leaf on the left to inspect symptoms, causes, and safe preventive actions.
            </p>
          </div>
        ) : (
          <div className="rounded-2xl border border-[#DCE4D5] bg-white p-6 sm:p-7 space-y-6">
            {/* Screening Mode Banner */}
            <div className="rounded-xl bg-[#F8FAF5] px-4 py-3 text-xs text-[#354B3C]">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-semibold text-[#166534]">
                  {result.analysisSource === 'plantvillage-ml-and-gemini'
                    ? 'PlantVillage MobileNetV2 ML + AI Explanation'
                    : 'Preliminary AI Visual Screening (Not a Lab Diagnosis)'}
                </span>
                {savedNotice && <span className="font-semibold text-[#166534]">Saved to Farm History</span>}
              </div>
              <p className="mt-1 text-[#4A5D50]">{result.disclaimer}</p>
            </div>

            {/* Primary Result Header */}
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#E9EFE3] pb-5">
              <div>
                <p className="text-xs font-medium text-[#4A5D50]">
                  Crop: {result.cropName} · Category: {result.diseaseCategory}
                </p>
                <h3 className="mt-1 font-display text-2xl font-bold text-[#142419]">
                  {result.predictedDisease}
                </h3>
                <p className="mt-1.5 text-xs text-[#4A5D50]">{result.uncertaintyNote}</p>
              </div>

              <div className="rounded-xl border border-[#DCE4D5] bg-[#F8FAF5] px-4 py-2.5 text-right">
                <p className="text-[11px] font-medium text-[#4A5D50]">Screening Confidence</p>
                <p className="font-mono text-2xl font-bold tabular-nums text-[#166534]">
                  {result.confidence}%
                </p>
              </div>
            </div>

            {result.mlTopPredictions && result.mlTopPredictions.length > 0 && (
              <div>
                <p className="text-xs font-bold text-[#354B3C]">Pretrained Classifier Top Matches</p>
                <div className="mt-2 flex flex-wrap gap-3 text-xs font-mono tabular-nums text-[#4A5D50]">
                  {result.mlTopPredictions.map((p) => (
                    <span key={p.label}>
                      {p.label} ({p.score}%)
                    </span>
                  ))}
                </div>
              </div>
            )}

            {result.unableToIdentify ? (
              <div className="rounded-xl border border-amber-200 bg-amber-50 p-5 space-y-3">
                <div className="flex items-center gap-2 font-display text-base font-bold text-amber-900">
                  <HelpCircle className="h-5 w-5 shrink-0" />
                  <span>Clearer Photo Needed</span>
                </div>
                <p className="text-sm text-amber-900">{result.whenToConsultExpert}</p>
                {result.preventiveMeasures.length > 0 && (
                  <ul className="list-disc pl-5 text-xs text-amber-800 space-y-1">
                    {result.preventiveMeasures.map((tip) => (
                      <li key={tip}>{tip}</li>
                    ))}
                  </ul>
                )}
              </div>
            ) : (
              <div className="grid gap-5 sm:grid-cols-2">
                <div className="space-y-2">
                  <h4 className="font-display text-sm font-bold text-[#142419]">Observed Symptoms</h4>
                  <ul className="space-y-1.5 text-sm text-[#354B3C]">
                    {result.symptoms.map((s) => (
                      <li key={s} className="flex items-start gap-2">
                        <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#166534]" />
                        <span>{s}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="space-y-2">
                  <h4 className="font-display text-sm font-bold text-[#142419]">Possible Causes</h4>
                  <ul className="space-y-1.5 text-sm text-[#354B3C]">
                    {result.possibleCauses.map((c) => (
                      <li key={c} className="flex items-start gap-2">
                        <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#CA8A04]" />
                        <span>{c}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="space-y-2 sm:col-span-2">
                  <h4 className="font-display text-sm font-bold text-[#142419]">
                    Recommended Preventive Measures
                  </h4>
                  <ul className="grid gap-2 sm:grid-cols-2">
                    {result.preventiveMeasures.map((p) => (
                      <li
                        key={p}
                        className="flex items-start gap-2 rounded-xl bg-[#F8FAF5] p-3 text-xs leading-relaxed text-[#142419]"
                      >
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#166534]" />
                        <span>{p}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="space-y-2 sm:col-span-2">
                  <h4 className="font-display text-sm font-bold text-[#142419]">
                    Safe Field Management Options
                  </h4>
                  <ul className="space-y-1.5 text-sm text-[#354B3C]">
                    {result.treatmentOptions.map((opt) => (
                      <li key={opt} className="flex items-start gap-2">
                        <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#22C55E]" />
                        <span>{opt}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-xl border border-[#DCE4D5] bg-[#F8FAF5] p-4 sm:col-span-2">
                  <div className="flex items-center gap-2 text-xs font-bold text-[#166534]">
                    <ShieldAlert className="h-4 w-4 shrink-0" />
                    <span>When to Consult an Agricultural Expert</span>
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#354B3C]">
                    {result.whenToConsultExpert}
                  </p>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
