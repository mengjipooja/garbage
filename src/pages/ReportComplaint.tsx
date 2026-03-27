import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { Camera, MapPin, Upload, AlertCircle, CheckCircle, Loader2, Sparkles, Trash2 } from 'lucide-react';
import { MapContainer, TileLayer, Marker, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import { GoogleGenAI } from "@google/genai";

// Fix Leaflet icon issue
const DefaultIcon = L.icon({
    iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
    shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
    iconSize: [25, 41],
    iconAnchor: [12, 41]
});
L.Marker.prototype.options.icon = DefaultIcon;

function LocationMarker({ position, setPosition }: { position: [number, number], setPosition: (pos: [number, number]) => void }) {
  useMapEvents({
    click(e) {
      setPosition([e.latlng.lat, e.latlng.lng]);
    },
  });

  return position ? <Marker position={position} /> : null;
}

export default function ReportComplaint() {
  const [image, setImage] = useState<string | null>(null);
  const [description, setDescription] = useState('');
  const [location, setLocation] = useState<[number, number] | null>(null);
  const [loading, setLoading] = useState(false);
  const [fetchingLocation, setFetchingLocation] = useState(false);
  const [analyzingImage, setAnalyzingImage] = useState(false);
  const [aiAnalysis, setAiAnalysis] = useState<{ isGarbage: boolean; confidence: number; tags: string[] } | null>(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [isCameraOpen, setIsCameraOpen] = useState(false);
  
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    fetchCurrentLocation();
  }, []);

  const startCamera = async () => {
    setIsCameraOpen(true);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch (err) {
      console.error("Camera error:", err);
      setError("Could not access camera. Please check permissions.");
      setIsCameraOpen(false);
    }
  };

  const stopCamera = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach(track => track.stop());
    }
    setIsCameraOpen(false);
  };

  const capturePhoto = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        const dataUrl = canvas.toDataURL('image/jpeg');
        setImage(dataUrl);
        analyzeImageWithAI(dataUrl);
        stopCamera();
      }
    }
  };

  const analyzeImageWithAI = async (base64Image: string) => {
    setAnalyzingImage(true);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
      const base64Data = base64Image.split(',')[1];
      
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: [
          {
            parts: [
              { text: "Analyze this image. Is it a photo of garbage or waste dumped in a public area? Respond in JSON format with fields: 'isGarbage' (boolean), 'confidence' (number 0-1), and 'tags' (array of strings describing the waste)." },
              { inlineData: { mimeType: "image/jpeg", data: base64Data } }
            ]
          }
        ],
        config: { responseMimeType: "application/json" }
      });

      const analysis = JSON.parse(response.text || '{}');
      setAiAnalysis(analysis);
    } catch (err) {
      console.error("AI Analysis failed:", err);
    } finally {
      setAnalyzingImage(false);
    }
  };

  const fetchCurrentLocation = () => {
    setFetchingLocation(true);
    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setLocation([position.coords.latitude, position.coords.longitude]);
          setFetchingLocation(false);
        },
        (err) => {
          console.error(err);
          setError("Could not fetch location automatically. Please select on map.");
          setFetchingLocation(false);
          setLocation([19.0760, 72.8777]); // Mumbai
        }
      );
    } else {
      setError("Geolocation is not supported by your browser.");
      setFetchingLocation(false);
      setLocation([19.0760, 72.8777]);
    }
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64 = reader.result as string;
        setImage(base64);
        analyzeImageWithAI(base64);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!image || !location) {
      setError("Please provide both an image and location.");
      return;
    }

    setLoading(true);
    setError('');

    try {
      const res = await fetch('/api/complaints', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          image,
          description: aiAnalysis ? `[AI Tags: ${aiAnalysis.tags.join(', ')}] ${description}` : description,
          location: { lat: location[0], lng: location[1] }
        }),
      });

      if (res.ok) {
        setSuccess(true);
        setTimeout(() => navigate('/status'), 2000);
      } else {
        setError("Failed to submit report. Please try again.");
      }
    } catch (err) {
      setError("Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="max-w-2xl mx-auto text-center py-20">
        <motion.div 
          initial={{ scale: 0.5, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="bg-white p-12 rounded-3xl shadow-xl border border-neutral-100"
        >
          <div className="bg-emerald-100 w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-6 text-emerald-600">
            <CheckCircle size={60} />
          </div>
          <h2 className="text-3xl font-bold mb-4">Report Submitted!</h2>
          <p className="text-neutral-600 text-lg">Thank you for helping us keep the city clean. Redirecting to status page...</p>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-neutral-900">Report Garbage</h1>
        <p className="text-neutral-500">Provide details about the garbage dump to help us locate and clean it.</p>
      </div>

      <form onSubmit={handleSubmit} className="grid lg:grid-cols-2 gap-8">
        <div className="space-y-6">
          {/* Image Upload */}
          <div className="bg-white p-6 rounded-2xl border border-neutral-100 shadow-sm">
            <label className="block text-sm font-bold text-neutral-700 mb-4 uppercase tracking-widest">1. Upload Photo</label>
            
            <div className="flex gap-4 mb-4">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="flex-1 bg-neutral-100 text-neutral-700 py-3 rounded-xl font-bold text-sm hover:bg-neutral-200 transition-all flex items-center justify-center gap-2"
              >
                <Upload size={18} />
                Upload File
              </button>
              <button
                type="button"
                onClick={startCamera}
                className="flex-1 bg-emerald-50 text-emerald-600 py-3 rounded-xl font-bold text-sm hover:bg-emerald-100 transition-all flex items-center justify-center gap-2"
              >
                <Camera size={18} />
                Live Photo
              </button>
            </div>

            {isCameraOpen ? (
              <div className="aspect-video rounded-xl overflow-hidden bg-black relative">
                <video 
                  ref={videoRef} 
                  autoPlay 
                  playsInline 
                  className="w-full h-full object-cover"
                />
                <div className="absolute bottom-4 left-0 right-0 flex justify-center gap-4">
                  <button
                    type="button"
                    onClick={capturePhoto}
                    className="bg-emerald-600 text-white p-4 rounded-full shadow-lg hover:bg-emerald-700 transition-all"
                  >
                    <Camera size={24} />
                  </button>
                  <button
                    type="button"
                    onClick={stopCamera}
                    className="bg-red-500 text-white p-4 rounded-full shadow-lg hover:bg-red-600 transition-all"
                  >
                    <Trash2 size={24} />
                  </button>
                </div>
              </div>
            ) : (
              <div 
                onClick={() => fileInputRef.current?.click()}
                className={`aspect-video rounded-xl border-2 border-dashed flex flex-col items-center justify-center cursor-pointer transition-all overflow-hidden relative group ${
                  image ? 'border-emerald-500' : 'border-neutral-200 hover:border-emerald-400 hover:bg-emerald-50'
                }`}
              >
                {image ? (
                  <>
                    <img src={image} alt="Preview" className="w-full h-full object-cover" />
                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white font-bold">
                      Change Photo
                    </div>
                    {analyzingImage && (
                      <div className="absolute inset-0 bg-emerald-900/60 backdrop-blur-sm flex flex-col items-center justify-center text-white p-4 text-center">
                        <Sparkles className="animate-pulse mb-2" size={32} />
                        <p className="text-sm font-bold">AI Analyzing Image...</p>
                      </div>
                    )}
                  </>
                ) : (
                  <>
                    <div className="bg-emerald-50 p-4 rounded-full text-emerald-600 mb-3">
                      <Camera size={32} />
                    </div>
                    <p className="text-neutral-600 font-medium">Select or Take Photo</p>
                    <p className="text-neutral-400 text-xs mt-1">JPG, PNG up to 10MB</p>
                  </>
                )}
              </div>
            )}
            
            <canvas ref={canvasRef} className="hidden" />
            
            {aiAnalysis && (
              <motion.div 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className={`mt-4 p-4 rounded-xl border flex items-start gap-3 ${
                  aiAnalysis.isGarbage ? 'bg-emerald-50 border-emerald-100 text-emerald-700' : 'bg-amber-50 border-amber-100 text-amber-700'
                }`}
              >
                <Sparkles size={20} className="shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-bold">AI Analysis Result:</p>
                  <p className="text-xs mt-1">
                    {aiAnalysis.isGarbage 
                      ? `Detected garbage with ${(aiAnalysis.confidence * 100).toFixed(0)}% confidence.` 
                      : "This doesn't look like a typical garbage dump. Please ensure you are reporting valid waste."}
                  </p>
                  {aiAnalysis.tags.length > 0 && (
                    <div className="flex flex-wrap gap-1 mt-2">
                      {aiAnalysis.tags.map((tag, i) => (
                        <span key={i} className="px-2 py-0.5 bg-white/50 rounded-md text-[10px] font-bold uppercase">
                          {tag}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </motion.div>
            )}
            <input 
              type="file" 
              ref={fileInputRef} 
              onChange={handleImageChange} 
              accept="image/*" 
              className="hidden" 
              capture="environment"
            />
          </div>

          {/* Description */}
          <div className="bg-white p-6 rounded-2xl border border-neutral-100 shadow-sm">
            <label className="block text-sm font-bold text-neutral-700 mb-4 uppercase tracking-widest">2. Description (Optional)</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full p-4 bg-neutral-50 border border-neutral-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none min-h-[120px]"
              placeholder="Add any additional details (e.g., near the park entrance, large pile of plastic...)"
            />
          </div>
        </div>

        <div className="space-y-6">
          {/* Location Map */}
          <div className="bg-white p-6 rounded-2xl border border-neutral-100 shadow-sm h-full flex flex-col">
            <div className="flex items-center justify-between mb-4">
              <label className="block text-sm font-bold text-neutral-700 uppercase tracking-widest">3. Confirm Location</label>
              <button 
                type="button"
                onClick={fetchCurrentLocation}
                className="text-emerald-600 text-xs font-bold flex items-center gap-1 hover:underline"
              >
                <MapPin size={14} />
                Refresh GPS
              </button>
            </div>
            
            <div className="flex-1 min-h-[300px] rounded-xl overflow-hidden border border-neutral-200 relative">
              {fetchingLocation && (
                <div className="absolute inset-0 bg-white/80 z-20 flex flex-col items-center justify-center gap-2">
                  <Loader2 className="animate-spin text-emerald-600" />
                  <span className="text-sm font-medium text-neutral-600">Fetching GPS...</span>
                </div>
              )}
              {location && (
                <MapContainer center={location} zoom={15} scrollWheelZoom={false}>
                  <TileLayer
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                  />
                  <LocationMarker position={location} setPosition={setLocation} />
                </MapContainer>
              )}
            </div>
            <p className="text-xs text-neutral-400 mt-3 italic">
              * Click on the map to adjust the pin if the GPS is inaccurate.
            </p>
          </div>
        </div>

        <div className="lg:col-span-2">
          {error && (
            <div className="bg-red-50 text-red-600 p-4 rounded-xl mb-6 flex items-center gap-3 border border-red-100">
              <AlertCircle size={20} />
              <span className="text-sm font-medium">{error}</span>
            </div>
          )}
          
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-emerald-600 text-white py-5 rounded-2xl font-bold text-xl hover:bg-emerald-700 transition-all disabled:opacity-50 flex items-center justify-center gap-3 shadow-xl shadow-emerald-100"
          >
            {loading ? (
              <>
                <Loader2 className="animate-spin" />
                Submitting Report...
              </>
            ) : (
              <>
                <Upload size={24} />
                Submit Report
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
