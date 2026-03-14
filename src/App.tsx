import React, { useState, useRef } from 'react';
import { 
  Coffee, 
  Utensils, 
  Clock, 
  MapPin, 
  Instagram, 
  Facebook, 
  Camera, 
  Loader2, 
  ChevronRight,
  Menu as MenuIcon,
  X
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { GoogleGenAI } from "@google/genai";
import Markdown from 'react-markdown';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const MENU_DATA = {
  breakfast: [
    { name: "Avocado Toast", price: "$14", description: "Smashed avocado, radish, chili flakes, poached egg on sourdough." },
    { name: "Sunshine Bowl", price: "$12", description: "Greek yogurt, seasonal berries, house-made granola, honey drizzle." },
    { name: "Brioche French Toast", price: "$15", description: "Caramelized bananas, maple syrup, whipped mascarpone." },
  ],
  lunch: [
    { name: "Aldora Burger", price: "$18", description: "Grass-fed beef, aged cheddar, caramelized onions, truffle aioli." },
    { name: "Harvest Salad", price: "$16", description: "Roasted squash, kale, quinoa, pomegranate, lemon tahini dressing." },
    { name: "Chicken Pesto Panini", price: "$15", description: "Grilled chicken, basil pesto, fresh mozzarella, sun-dried tomatoes." },
  ],
  drinks: [
    { name: "Signature Latte", price: "$6", description: "Double shot espresso, steamed milk, hint of vanilla and cinnamon." },
    { name: "Cold Brew", price: "$5", description: "12-hour steeped, smooth and bold." },
    { name: "Hibiscus Iced Tea", price: "$4.5", description: "Refreshing floral notes with a touch of agave." },
  ]
};

export default function App() {
  const [activeTab, setActiveTab] = useState<'breakfast' | 'lunch' | 'drinks'>('breakfast');
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<string | null>(null);
  const [previewImage, setPreviewImage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onloadend = () => {
      setPreviewImage(reader.result as string);
      analyzeImage(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  const analyzeImage = async (base64Data: string) => {
    setAnalyzing(true);
    setAnalysisResult(null);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY! });
      const model = "gemini-3.1-pro-preview";
      
      const prompt = "Analyze this food image from Sunshine Cafe Aldora. Identify the dish, describe its ingredients, estimate its nutritional value, and give a fun, appetizing description. If it's not food, politely ask for a food photo.";
      
      const result = await ai.models.generateContent({
        model: model,
        contents: {
          parts: [
            { text: prompt },
            {
              inlineData: {
                mimeType: "image/jpeg",
                data: base64Data.split(',')[1]
              }
            }
          ]
        }
      });

      setAnalysisResult(result.text || "Could not analyze the image.");
    } catch (error) {
      console.error("Analysis error:", error);
      setAnalysisResult("Sorry, I encountered an error while analyzing your photo. Please try again.");
    } finally {
      setAnalyzing(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      {/* Navigation */}
      <nav className="fixed w-full z-50 bg-cafe-cream/80 backdrop-blur-md border-b border-cafe-olive/10">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 bg-cafe-olive rounded-full flex items-center justify-center text-cafe-cream">
              <Coffee size={20} />
            </div>
            <span className="text-2xl font-semibold tracking-tight">Aldora</span>
          </div>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center gap-8 text-sm uppercase tracking-widest font-medium">
            <a href="#menu" className="hover:text-cafe-gold transition-colors">Menu</a>
            <a href="#about" className="hover:text-cafe-gold transition-colors">About</a>
            <a href="#ai-analyzer" className="hover:text-cafe-gold transition-colors">AI Analyzer</a>
            <a href="#location" className="hover:text-cafe-gold transition-colors">Location</a>
          </div>

          <button 
            className="md:hidden p-2"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
          >
            {isMenuOpen ? <X /> : <MenuIcon />}
          </button>
        </div>
      </nav>

      {/* Mobile Menu Overlay */}
      <AnimatePresence>
        {isMenuOpen && (
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="fixed inset-0 z-40 bg-cafe-cream pt-24 px-6 md:hidden"
          >
            <div className="flex flex-col gap-6 text-2xl font-medium">
              <a href="#menu" onClick={() => setIsMenuOpen(false)}>Menu</a>
              <a href="#about" onClick={() => setIsMenuOpen(false)}>About</a>
              <a href="#ai-analyzer" onClick={() => setIsMenuOpen(false)}>AI Analyzer</a>
              <a href="#location" onClick={() => setIsMenuOpen(false)}>Location</a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <main className="flex-grow">
        {/* Hero Section */}
        <section className="relative h-screen flex items-center justify-center overflow-hidden">
          <div className="absolute inset-0 z-0">
            <img 
              src="https://images.unsplash.com/photo-1554118811-1e0d58224f24?auto=format&fit=crop&q=80&w=2000" 
              alt="Cafe Interior" 
              className="w-full h-full object-cover brightness-75"
              referrerPolicy="no-referrer"
            />
          </div>
          <div className="relative z-10 text-center text-white px-6">
            <motion.p 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="uppercase tracking-[0.3em] text-sm mb-4 font-sans font-semibold"
            >
              Est. 2024 • Aldora District
            </motion.p>
            <motion.h1 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="text-7xl md:text-9xl font-light mb-8 leading-none"
            >
              Sunshine <br /> <span className="italic font-normal">Cafe</span>
            </motion.h1>
            <motion.div
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              transition={{ delay: 0.6 }}
            >
              <a 
                href="#menu"
                className="inline-block px-10 py-4 border border-white text-white hover:bg-white hover:text-cafe-ink transition-all duration-300 rounded-full uppercase text-xs tracking-widest font-semibold"
              >
                Explore Menu
              </a>
            </motion.div>
          </div>
        </section>

        {/* About Section */}
        <section id="about" className="py-24 px-6 max-w-7xl mx-auto grid md:grid-cols-2 gap-16 items-center">
          <div className="relative">
            <div className="aspect-[3/4] rounded-[32px] overflow-hidden shadow-2xl">
              <img 
                src="https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&q=80&w=1000" 
                alt="Coffee and Pastry" 
                className="w-full h-full object-cover"
                referrerPolicy="no-referrer"
              />
            </div>
            <div className="absolute -bottom-8 -right-8 w-48 h-48 bg-cafe-olive rounded-full flex items-center justify-center text-white p-8 text-center leading-tight shadow-xl">
              <p className="text-sm font-sans font-medium uppercase tracking-wider">Roasted with Love in Aldora</p>
            </div>
          </div>
          <div className="space-y-8">
            <h2 className="text-5xl font-light leading-tight">A sanctuary for <br /> <span className="italic">slow mornings</span> and <br /> vibrant afternoons.</h2>
            <p className="text-lg text-cafe-ink/70 leading-relaxed font-sans">
              At Sunshine Cafe Aldora, we believe every cup tells a story. From our locally sourced beans to our seasonal, chef-driven menu, we invite you to pause, breathe, and savor the moment in our sun-drenched space.
            </p>
            <div className="grid grid-cols-2 gap-8 pt-8">
              <div>
                <h4 className="font-sans font-bold uppercase text-xs tracking-widest mb-2">Location</h4>
                <p className="text-sm">123 Sunbeam Street,<br />Aldora District</p>
              </div>
              <div>
                <h4 className="font-sans font-bold uppercase text-xs tracking-widest mb-2">Hours</h4>
                <p className="text-sm">Mon - Fri: 7am - 6pm<br />Sat - Sun: 8am - 8pm</p>
              </div>
            </div>
          </div>
        </section>

        {/* Menu Section */}
        <section id="menu" className="py-24 bg-white">
          <div className="max-w-7xl mx-auto px-6">
            <div className="text-center mb-16">
              <h2 className="text-6xl font-light mb-8">The Menu</h2>
              <div className="flex justify-center gap-4 md:gap-8">
                {(['breakfast', 'lunch', 'drinks'] as const).map((tab) => (
                  <button
                    key={tab}
                    onClick={() => setActiveTab(tab)}
                    className={cn(
                      "pb-2 text-sm uppercase tracking-widest font-bold transition-all border-b-2",
                      activeTab === tab 
                        ? "border-cafe-olive text-cafe-olive" 
                        : "border-transparent text-cafe-ink/40 hover:text-cafe-ink"
                    )}
                  >
                    {tab}
                  </button>
                ))}
              </div>
            </div>

            <motion.div 
              key={activeTab}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="grid md:grid-cols-2 gap-x-24 gap-y-12"
            >
              {MENU_DATA[activeTab].map((item, idx) => (
                <div key={idx} className="group cursor-default">
                  <div className="flex justify-between items-baseline mb-2">
                    <h3 className="text-2xl font-medium group-hover:text-cafe-gold transition-colors">{item.name}</h3>
                    <div className="flex-grow border-b border-dotted border-cafe-ink/20 mx-4"></div>
                    <span className="text-xl font-sans font-light">{item.price}</span>
                  </div>
                  <p className="text-cafe-ink/60 font-sans text-sm">{item.description}</p>
                </div>
              ))}
            </motion.div>
          </div>
        </section>

        {/* AI Analyzer Section */}
        <section id="ai-analyzer" className="py-24 bg-cafe-olive text-cafe-cream">
          <div className="max-w-4xl mx-auto px-6 text-center">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 mb-8">
              <Camera size={16} />
              <span className="text-xs font-sans font-bold uppercase tracking-widest">AI Dish Analyzer</span>
            </div>
            <h2 className="text-5xl font-light mb-6">Curious about your dish?</h2>
            <p className="text-lg text-cafe-cream/70 mb-12 font-sans max-w-2xl mx-auto">
              Snap a photo of your meal or a menu item, and our AI will analyze the ingredients and nutritional details for you.
            </p>

            <div className="bg-white/5 rounded-3xl p-8 border border-white/10">
              {!previewImage ? (
                <div 
                  onClick={() => fileInputRef.current?.click()}
                  className="aspect-video border-2 border-dashed border-white/20 rounded-2xl flex flex-col items-center justify-center cursor-pointer hover:bg-white/5 transition-colors"
                >
                  <Camera size={48} className="mb-4 opacity-50" />
                  <p className="font-sans font-medium">Click to upload or take a photo</p>
                  <p className="text-xs opacity-50 mt-2">Supports JPG, PNG</p>
                </div>
              ) : (
                <div className="space-y-8">
                  <div className="relative aspect-video rounded-2xl overflow-hidden shadow-2xl max-w-md mx-auto">
                    <img src={previewImage} alt="Preview" className="w-full h-full object-cover" />
                    <button 
                      onClick={() => {
                        setPreviewImage(null);
                        setAnalysisResult(null);
                      }}
                      className="absolute top-4 right-4 p-2 bg-black/50 rounded-full text-white hover:bg-black/70 transition-colors"
                    >
                      <X size={20} />
                    </button>
                  </div>

                  {analyzing && (
                    <div className="flex flex-col items-center gap-4 py-8">
                      <Loader2 className="animate-spin text-cafe-gold" size={40} />
                      <p className="font-sans italic animate-pulse">Consulting our digital chef...</p>
                    </div>
                  )}

                  {analysisResult && (
                    <motion.div 
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="text-left bg-white/10 rounded-2xl p-8 border border-white/10"
                    >
                      <div className="markdown-body prose prose-invert max-w-none">
                        <Markdown>{analysisResult}</Markdown>
                      </div>
                    </motion.div>
                  )}
                </div>
              )}
              <input 
                type="file" 
                ref={fileInputRef} 
                onChange={handleImageUpload} 
                className="hidden" 
                accept="image/*"
              />
            </div>
          </div>
        </section>

        {/* Location & Contact */}
        <section id="location" className="py-24 px-6">
          <div className="max-w-7xl mx-auto grid md:grid-cols-3 gap-12">
            <div className="space-y-6">
              <h3 className="text-3xl font-light italic">Visit Us</h3>
              <div className="flex gap-4">
                <MapPin className="text-cafe-gold shrink-0" />
                <p className="font-sans text-cafe-ink/70">123 Sunbeam Street,<br />Aldora District, AL 54321</p>
              </div>
              <div className="flex gap-4">
                <Clock className="text-cafe-gold shrink-0" />
                <p className="font-sans text-cafe-ink/70">Open Daily<br />7:00 AM — 8:00 PM</p>
              </div>
              <div className="flex gap-4 pt-4">
                <a href="#" className="p-3 bg-cafe-olive text-white rounded-full hover:bg-cafe-gold transition-colors">
                  <Instagram size={20} />
                </a>
                <a href="#" className="p-3 bg-cafe-olive text-white rounded-full hover:bg-cafe-gold transition-colors">
                  <Facebook size={20} />
                </a>
              </div>
            </div>
            <div className="md:col-span-2">
              <div className="w-full h-[400px] bg-cafe-ink/5 rounded-[32px] overflow-hidden relative">
                <img 
                  src="https://images.unsplash.com/photo-1526772662000-3f88f10405ff?auto=format&fit=crop&q=80&w=1200" 
                  alt="Map Placeholder" 
                  className="w-full h-full object-cover grayscale opacity-50"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="bg-white p-6 rounded-2xl shadow-2xl flex items-center gap-4">
                    <div className="w-12 h-12 bg-cafe-olive rounded-full flex items-center justify-center text-white">
                      <MapPin />
                    </div>
                    <div>
                      <p className="font-bold">Sunshine Cafe Aldora</p>
                      <p className="text-sm text-cafe-ink/60">Get Directions</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="bg-cafe-ink text-cafe-cream py-12 px-6">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-8">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-white/10 rounded-full flex items-center justify-center">
              <Coffee size={16} />
            </div>
            <span className="text-xl font-semibold tracking-tight">Aldora</span>
          </div>
          <p className="text-xs font-sans opacity-50 uppercase tracking-widest">
            © 2024 Sunshine Cafe Aldora. All rights reserved.
          </p>
          <div className="flex gap-8 text-xs uppercase tracking-widest font-bold">
            <a href="#" className="hover:text-cafe-gold">Privacy</a>
            <a href="#" className="hover:text-cafe-gold">Terms</a>
            <a href="#" className="hover:text-cafe-gold">Contact</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
