import React, { useState, useEffect, useRef } from 'react';
import {
  Play,
  Pause,
  RotateCcw,
  Volume2,
  VolumeX,
  Maximize2,
  Subtitles,
  HelpCircle,
  Droplets,
  Leaf,
  PackageCheck,
  ChevronDown,
  Sparkles,
  Flower2,
  Clock,
  CheckCircle2,
  Search,
  MessageSquare,
  ShieldAlert,
  Sliders,
  Volume
} from 'lucide-react';

interface FAQPageProps {
  onNavigate: (tab: string, param?: string) => void;
}

interface Chapter {
  id: number;
  time: string;
  timestamp: number; // in seconds
  title: string;
  description: string;
  artisanTip: string;
}

const chapters: Chapter[] = [
  {
    id: 1,
    time: '00:00',
    timestamp: 0,
    title: 'Pre-Puja Storage & Gentle Care',
    description: 'Keep your unbaked mitti idol in a cool, dry, shaded place away from direct rain or dampness. Wipe gently with a soft dry cloth.',
    artisanTip: 'Never spray water or liquid perfumes on unbaked mitti prior to Puja day.',
  },
  {
    id: 2,
    time: '01:15',
    timestamp: 75,
    title: 'Setting Up the Home Immersion Bucket',
    description: 'Fill a clean bucket, tub, or large clay pot with clean water. Decorate the water with fresh marigold petals and kumkum.',
    artisanTip: 'Use a container slightly taller than the idol height to ensure full submersion.',
  },
  {
    id: 3,
    time: '02:30',
    timestamp: 150,
    title: 'Sacred Immersion & 45-Min Dissolution',
    description: 'Chant "Ganpati Bappa Morya" and gently submerge the idol. Within 45 to 60 minutes, the pure river clay completely dissolves.',
    artisanTip: 'Because our dyes are organic water colors, the water turns rich earthy brown without any chemical fumes.',
  },
  {
    id: 4,
    time: '04:00',
    timestamp: 240,
    title: 'Tulsi & Garden Soil Enrichment',
    description: 'Pour the sacred silt-rich water directly into your potted plants, garden bed, or Tulsi plant as a blessed natural fertilizer.',
    artisanTip: 'The organic silt retains soil moisture and nourishes your home garden.',
  },
];

const faqCategories = [
  {
    id: 'care',
    name: 'Clay Idol Care & Visarjan',
    icon: Droplets,
    badgeColor: 'bg-blue-500/10 text-blue-600 border-blue-200',
    questions: [
      {
        q: 'How should I store and care for my Mitti Idol before Puja?',
        a: 'Keep your handcrafted clay idol in a clean, dry, shaded area away from direct sunlight, rain, or dampness. Use a soft, dry duster to wipe off dust. Avoid touching with wet hands or applying liquid sprays until the sacred Vinayaka Chavithi Puja day.',
      },
      {
        q: 'How does the home Visarjan process work with pure Mitti?',
        a: 'Fill a large bucket, tub, or garden container with clean water and submerge the idol. Made from 100% unbaked Krishna river silt, the idol dissolves completely within 45 to 60 minutes. You can safely pour the nutrient-rich sacred soil water into your home garden plants or Tulsi pot!',
      },
      {
        q: 'Can I perform Visarjan inside my apartment or balcony?',
        a: 'Yes, absolutely! Home bucket Visarjan was specifically popularized for urban apartment residents. It avoids crowded public water bodies, traffic jams, and pollution while maintaining 100% sacred Vedic purity.',
      },
    ],
  },
  {
    id: 'shipping',
    name: 'Shipping Safety & Crate Guarantee',
    icon: PackageCheck,
    badgeColor: 'bg-amber-500/10 text-amber-700 border-amber-200',
    questions: [
      {
        q: 'How do you prevent fragile clay idols from breaking during transit?',
        a: 'Every idol is nestled in custom-molded shock-absorbent foam beds inside reinforced, multi-layered wooden or corrugated eco-crates. In the rare event of transit damage, we provide a 100% free immediate replacement or full refund without hassle.',
      },
      {
        q: 'How fast is delivery in Vijayawada and across other states?',
        a: 'We provide 100% FREE doorstep delivery across Vijayawada (Patamata, Benz Circle, MG Road, Bhavanipuram, etc.) within 24–48 hours. Express shipping across Andhra Pradesh & Telangana takes 2–3 days with live WhatsApp photo inspection before dispatch.',
      },
    ],
  },
  {
    id: 'materials',
    name: 'Eco Materials & Zero PoP',
    icon: Leaf,
    badgeColor: 'bg-emerald-500/10 text-emerald-700 border-emerald-200',
    questions: [
      {
        q: 'Are your idols 100% natural, chemical-free, and eco-safe?',
        a: 'Absolutely. Our artisans use pure Krishna river clay (mitti) and organic vegetable dyes like turmeric, kumkum, and natural earth pigments. They contain ZERO Plaster of Paris (PoP), zero chemical glues, zero synthetic acrylic paints, and zero heavy metal toxins.',
      },
      {
        q: 'Why choose Mitti Ganesha over Plaster of Paris (PoP) idols?',
        a: 'PoP idols take months or years to disintegrate in water bodies, poisoning marine ecosystems with heavy lead and synthetic chemicals. Natural Mitti idols dissolve harmlessly within an hour, returning organically back to Mother Earth with divine purity.',
      },
    ],
  },
];

export const FAQPage: React.FC<FAQPageProps> = ({ onNavigate }) => {
  // Video player states
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0); // 0 to 300 seconds
  const [duration] = useState(300); // 5 minutes total duration
  const [volume, setVolume] = useState(0.8);
  const [isMuted, setIsMuted] = useState(false);
  const [playbackSpeed, setPlaybackSpeed] = useState(1);
  const [showSubtitles, setShowSubtitles] = useState(true);
  const [audioNarration, setAudioNarration] = useState(true);
  const [activeChapterIndex, setActiveChapterIndex] = useState(0);

  // FAQ search & tab states
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [expandedFaqs, setExpandedFaqs] = useState<Record<string, boolean>>({
    'care-0': true,
  });

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const animationFrameRef = useRef<number | null>(null);

  // Sync active chapter with currentTime
  useEffect(() => {
    let currentIdx = 0;
    for (let i = chapters.length - 1; i >= 0; i--) {
      if (currentTime >= chapters[i].timestamp) {
        currentIdx = i;
        break;
      }
    }
    setActiveChapterIndex(currentIdx);
  }, [currentTime]);

  // Video ticker effect
  useEffect(() => {
    let lastTime = performance.now();
    const updateVideo = (now: number) => {
      if (isPlaying) {
        const delta = (now - lastTime) / 1000;
        setCurrentTime((prev) => {
          const next = prev + delta * playbackSpeed;
          if (next >= duration) {
            setIsPlaying(false);
            return 0;
          }
          return next;
        });
      }
      lastTime = now;
      if (isPlaying) {
        animationFrameRef.current = requestAnimationFrame(updateVideo);
      }
    };

    if (isPlaying) {
      animationFrameRef.current = requestAnimationFrame(updateVideo);
    }

    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [isPlaying, playbackSpeed, duration]);

  // Speech Narration on chapter change
  useEffect(() => {
    if (isPlaying && audioNarration && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
        const chapter = chapters[activeChapterIndex];
        const utterance = new SpeechSynthesisUtterance(
          `${chapter.title}. ${chapter.description}`
        );
        utterance.rate = 0.9;
        utterance.pitch = 1.0;
        window.speechSynthesis.speak(utterance);
      } catch {
        /* Speech synthesis fallback */
      }
    }
  }, [activeChapterIndex, isPlaying, audioNarration]);

  // Render video canvas simulation frames
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = (canvas.width = canvas.parentElement?.clientWidth || 800);
    let height = (canvas.height = Math.round(width * (9 / 16)));

    // Clear
    ctx.fillStyle = '#1c1917'; // stone-900
    ctx.fillRect(0, 0, width, height);

    const activeChapter = chapters[activeChapterIndex];
    const progressInChapter =
      (currentTime - activeChapter.timestamp) / 75; // ~75s per chapter

    // Draw background gradient
    const bgGrad = ctx.createLinearGradient(0, 0, 0, height);
    if (activeChapterIndex === 0) {
      bgGrad.addColorStop(0, '#292524');
      bgGrad.addColorStop(1, '#1c1917');
    } else if (activeChapterIndex === 1) {
      bgGrad.addColorStop(0, '#1e293b');
      bgGrad.addColorStop(1, '#0f172a');
    } else if (activeChapterIndex === 2) {
      bgGrad.addColorStop(0, '#451a03');
      bgGrad.addColorStop(1, '#1c1917');
    } else {
      bgGrad.addColorStop(0, '#064e3b');
      bgGrad.addColorStop(1, '#022c22');
    }
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, width, height);

    // Draw water container
    const centerX = width / 2;
    const centerY = height / 2 + 20;

    if (activeChapterIndex >= 1) {
      // Draw bucket / tub
      ctx.beginPath();
      ctx.ellipse(centerX, centerY + 60, width * 0.25, height * 0.1, 0, 0, Math.PI * 2);
      ctx.fillStyle = activeChapterIndex === 2 ? 'rgba(120, 53, 15, 0.8)' : 'rgba(14, 116, 144, 0.6)';
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.strokeStyle = '#f59e0b';
      ctx.stroke();

      // Water ripples
      const rippleRadius = (Math.sin(currentTime * 3) * 10 + 40) % (width * 0.2);
      ctx.beginPath();
      ctx.ellipse(centerX, centerY + 60, rippleRadius, rippleRadius * 0.4, 0, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(253, 230, 138, 0.4)';
      ctx.stroke();
    }

    // Draw Clay Idol Silhouette or Dissolving Particles
    if (activeChapterIndex < 3) {
      const dissolveFactor = activeChapterIndex === 2 ? Math.min(1, Math.max(0, progressInChapter)) : 0;
      const idolY = centerY - (activeChapterIndex === 0 ? 40 : 0) + dissolveFactor * 40;
      const opacity = 1 - dissolveFactor * 0.7;

      ctx.save();
      ctx.globalAlpha = opacity;
      ctx.fillStyle = '#d97706'; // terracotta clay color
      
      // Crown
      ctx.beginPath();
      ctx.moveTo(centerX - 15, idolY - 60);
      ctx.lineTo(centerX + 15, idolY - 60);
      ctx.lineTo(centerX, idolY - 90);
      ctx.closePath();
      ctx.fill();

      // Head
      ctx.beginPath();
      ctx.arc(centerX, idolY - 40, 25, 0, Math.PI * 2);
      ctx.fill();

      // Trunk
      ctx.lineWidth = 8;
      ctx.strokeStyle = '#d97706';
      ctx.beginPath();
      ctx.moveTo(centerX, idolY - 35);
      ctx.quadraticCurveTo(centerX + 20, idolY - 20, centerX + 10, idolY - 10);
      ctx.stroke();

      // Body / Stomack
      ctx.beginPath();
      ctx.arc(centerX, idolY + 15, 40, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();

      // Dissolving particles if stage 2
      if (activeChapterIndex === 2) {
        ctx.fillStyle = '#f59e0b';
        for (let i = 0; i < 20; i++) {
          const px = centerX + (Math.sin(i * 10 + currentTime * 5) * 60);
          const py = idolY + (Math.cos(i * 5 + currentTime * 3) * 40);
          ctx.beginPath();
          ctx.arc(px, py, 3 + (i % 3), 0, Math.PI * 2);
          ctx.fill();
        }
      }
    } else {
      // Stage 4: Garden Soil & Plants
      ctx.fillStyle = '#10b981'; // Plants growing
      for (let p = -3; p <= 3; p++) {
        const px = centerX + p * 35;
        const py = centerY + 40;
        ctx.beginPath();
        ctx.arc(px, py - (Math.sin(currentTime * 2 + p) * 5 + 20), 12, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Floating marigold flowers
    ctx.fillStyle = '#f97316';
    for (let m = 0; m < 6; m++) {
      const mx = centerX + Math.cos(m * 1.2 + currentTime) * (width * 0.18);
      const my = centerY + 50 + Math.sin(m * 1.2 + currentTime) * 15;
      ctx.beginPath();
      ctx.arc(mx, my, 6, 0, Math.PI * 2);
      ctx.fill();
    }

    // Video Chapter Label Overlay
    ctx.fillStyle = 'rgba(0,0,0,0.6)';
    ctx.fillRect(16, 16, 260, 36);
    ctx.fillStyle = '#fef3c7';
    ctx.font = 'bold 12px sans-serif';
    ctx.fillText(`STEP ${activeChapter.id}: ${activeChapter.title}`, 28, 38);

  }, [currentTime, activeChapterIndex]);

  const togglePlay = () => {
    setIsPlaying(!isPlaying);
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    setCurrentTime(parseFloat(e.target.value));
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins < 10 ? '0' : ''}${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  const toggleFaq = (key: string) => {
    setExpandedFaqs((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  // Filter FAQs
  const filteredCategories = faqCategories
    .map((cat) => {
      if (selectedCategory !== 'all' && cat.id !== selectedCategory) return null;

      const matchedQuestions = cat.questions.filter(
        (q) =>
          q.q.toLowerCase().includes(searchQuery.toLowerCase()) ||
          q.a.toLowerCase().includes(searchQuery.toLowerCase())
      );

      if (matchedQuestions.length === 0) return null;

      return {
        ...cat,
        questions: matchedQuestions,
      };
    })
    .filter(Boolean);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-12">
      {/* Page Header */}
      <div className="text-center space-y-3 max-w-2xl mx-auto">
        <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold bg-amber-100 text-amber-900 border border-amber-300 shadow-2xs">
          <HelpCircle className="w-4 h-4 text-amber-800" /> Devotee Guide & FAQs
        </span>
        <h1 className="text-3xl sm:text-4xl font-serif font-bold text-amber-950">
          Eco Immersion Tutorial & FAQs
        </h1>
        <p className="text-xs sm:text-sm text-stone-600 leading-relaxed">
          Learn how to care for handcrafted mitti idols, perform sacred home bucket immersion in 45 minutes, and enrich your garden soil.
        </p>
      </div>

      {/* AI-Generated Tutorial Video Player Component */}
      <section className="bg-stone-900 rounded-3xl p-4 sm:p-6 text-stone-100 shadow-2xl border border-stone-800 space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-stone-800 pb-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-amber-500/10 rounded-2xl border border-amber-500/20 text-amber-400">
              <Sparkles className="w-6 h-6 animate-pulse" />
            </div>
            <div>
              <span className="text-[10px] font-extrabold text-amber-400 uppercase tracking-widest block font-mono">
                AI Artisan Video Guide
              </span>
              <h2 className="text-lg sm:text-xl font-serif font-bold text-amber-100">
                Eco-Friendly Idol Care & Home Visarjan Tutorial
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-2 self-start md:self-auto">
            <button
              onClick={() => setAudioNarration(!audioNarration)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer border ${
                audioNarration
                  ? 'bg-amber-600 text-stone-950 border-amber-500'
                  : 'bg-stone-800 text-stone-400 border-stone-700'
              }`}
            >
              <Volume className="w-3.5 h-3.5" />
              <span>{audioNarration ? 'Voiceover ON' : 'Voiceover OFF'}</span>
            </button>

            <span className="text-[11px] font-bold text-stone-400 bg-stone-800 px-3 py-1.5 rounded-xl border border-stone-700">
              HD • 5 Mins
            </span>
          </div>
        </div>

        {/* Video Canvas & Player Controls Container */}
        <div className="relative rounded-2xl overflow-hidden bg-stone-950 border border-stone-800 shadow-inner group">
          <canvas ref={canvasRef} className="w-full aspect-video block object-cover" />

          {/* Subtitles Overlay */}
          {showSubtitles && (
            <div className="absolute bottom-16 left-4 right-4 text-center pointer-events-none">
              <span className="inline-block bg-black/80 text-amber-200 text-xs sm:text-sm font-medium px-4 py-2 rounded-xl border border-amber-500/30 backdrop-blur-xs max-w-xl shadow-lg">
                "{chapters[activeChapterIndex].description}"
              </span>
            </div>
          )}

          {/* Video Control Bar Overlay */}
          <div className="p-4 bg-gradient-to-t from-stone-950 via-stone-950/90 to-transparent space-y-3">
            {/* Scrubber Bar */}
            <div className="flex items-center gap-3">
              <span className="text-[11px] font-mono text-amber-300 font-bold w-10 text-right">
                {formatTime(currentTime)}
              </span>
              <input
                type="range"
                min={0}
                max={duration}
                step={0.1}
                value={currentTime}
                onChange={handleSeek}
                className="w-full accent-amber-500 bg-stone-800 h-2 rounded-lg cursor-pointer"
              />
              <span className="text-[11px] font-mono text-stone-400 font-bold w-10">
                {formatTime(duration)}
              </span>
            </div>

            {/* Play/Pause & Options Controls */}
            <div className="flex items-center justify-between gap-4 flex-wrap">
              <div className="flex items-center gap-3">
                <button
                  onClick={togglePlay}
                  className="w-10 h-10 rounded-full bg-amber-500 hover:bg-amber-400 text-stone-950 font-bold flex items-center justify-center transition-transform active:scale-90 cursor-pointer shadow-md"
                >
                  {isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5 ml-0.5" />}
                </button>

                <button
                  onClick={() => setCurrentTime(0)}
                  className="p-2 text-stone-400 hover:text-white transition-colors cursor-pointer"
                  title="Replay Video"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>

                <div className="flex items-center gap-1">
                  <button
                    onClick={() => setIsMuted(!isMuted)}
                    className="p-2 text-stone-400 hover:text-white transition-colors cursor-pointer"
                  >
                    {isMuted || volume === 0 ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                  </button>
                  <input
                    type="range"
                    min={0}
                    max={1}
                    step={0.05}
                    value={isMuted ? 0 : volume}
                    onChange={(e) => {
                      setVolume(parseFloat(e.target.value));
                      setIsMuted(false);
                    }}
                    className="w-16 accent-amber-500 bg-stone-800 h-1.5 rounded cursor-pointer hidden sm:block"
                  />
                </div>
              </div>

              {/* Chapter Timeline Jumpers */}
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1 max-w-full">
                {chapters.map((chap, idx) => (
                  <button
                    key={chap.id}
                    onClick={() => {
                      setCurrentTime(chap.timestamp);
                      setIsPlaying(true);
                    }}
                    className={`px-2.5 py-1 rounded-lg text-[10px] font-bold whitespace-nowrap transition-all cursor-pointer border ${
                      activeChapterIndex === idx
                        ? 'bg-amber-500 text-stone-950 border-amber-400'
                        : 'bg-stone-800 text-stone-300 hover:bg-stone-700 border-stone-700'
                    }`}
                  >
                    {chap.time} Step {chap.id}
                  </button>
                ))}
              </div>

              {/* Speed & Subtitles Toggles */}
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setShowSubtitles(!showSubtitles)}
                  className={`p-2 rounded-lg transition-colors cursor-pointer border ${
                    showSubtitles
                      ? 'bg-amber-500/20 text-amber-400 border-amber-500/40'
                      : 'text-stone-500 border-transparent'
                  }`}
                  title="Toggle Subtitles"
                >
                  <Subtitles className="w-4 h-4" />
                </button>

                <select
                  value={playbackSpeed}
                  onChange={(e) => setPlaybackSpeed(parseFloat(e.target.value))}
                  className="bg-stone-800 text-stone-200 text-xs font-bold px-2 py-1 rounded-lg border border-stone-700 cursor-pointer"
                >
                  <option value={0.75}>0.75x</option>
                  <option value={1}>1.0x Normal</option>
                  <option value={1.25}>1.25x</option>
                  <option value={1.5}>1.5x</option>
                </select>
              </div>
            </div>
          </div>
        </div>

        {/* Video Step Cards Breakdown */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-2">
          {chapters.map((chap, idx) => {
            const isActive = activeChapterIndex === idx;
            return (
              <div
                key={chap.id}
                onClick={() => {
                  setCurrentTime(chap.timestamp);
                  setIsPlaying(true);
                }}
                className={`p-4 rounded-2xl border transition-all cursor-pointer space-y-2 relative overflow-hidden ${
                  isActive
                    ? 'bg-stone-800/90 border-amber-500/80 shadow-md ring-1 ring-amber-500/40'
                    : 'bg-stone-950/60 border-stone-800 hover:border-amber-500/30'
                }`}
              >
                <div className="flex items-center justify-between text-xs">
                  <span className="font-mono font-bold text-amber-400">{chap.time}</span>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold ${
                      isActive ? 'bg-amber-500 text-stone-950' : 'bg-stone-800 text-stone-400'
                    }`}
                  >
                    Step {chap.id}
                  </span>
                </div>

                <h4 className="font-serif font-bold text-sm text-amber-100">{chap.title}</h4>
                <p className="text-[11px] text-stone-400 leading-relaxed line-clamp-3">
                  {chap.description}
                </p>

                <div className="pt-2 border-t border-stone-800/80 flex items-start gap-1.5 text-[10px] text-amber-300 font-medium">
                  <Sparkles className="w-3 h-3 text-amber-400 shrink-0 mt-0.5" />
                  <span>Tip: {chap.artisanTip}</span>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Frequently Asked Questions Search & Accordion Section */}
      <section className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-amber-200 pb-4">
          <div>
            <h2 className="text-2xl font-serif font-bold text-amber-950">
              Browse Frequently Asked Questions
            </h2>
            <p className="text-xs text-amber-800 mt-0.5">
              Instant answers on shipping, customization, and pure clay benefits
            </p>
          </div>

          {/* Search Box */}
          <div className="relative w-full sm:w-72">
            <Search className="w-4 h-4 text-stone-400 absolute left-3 top-3" />
            <input
              type="text"
              placeholder="Search FAQs (e.g. Visarjan, PoP)..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-white border border-amber-200/90 rounded-xl pl-9 pr-4 py-2 text-xs text-stone-900 focus:outline-none focus:ring-2 focus:ring-amber-500/50 shadow-2xs"
            />
          </div>
        </div>

        {/* Category Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          <button
            onClick={() => setSelectedCategory('all')}
            className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer border ${
              selectedCategory === 'all'
                ? 'bg-amber-800 text-white border-amber-900 shadow-2xs'
                : 'bg-white text-stone-700 hover:bg-amber-50 border-amber-200'
            }`}
          >
            All Questions
          </button>
          {faqCategories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.id)}
              className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer border ${
                selectedCategory === cat.id
                  ? 'bg-amber-800 text-white border-amber-900 shadow-2xs'
                  : 'bg-white text-stone-700 hover:bg-amber-50 border-amber-200'
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>

        {/* Accordions */}
        <div className="space-y-6">
          {filteredCategories.length === 0 ? (
            <div className="bg-white p-10 rounded-2xl text-center border border-amber-200 space-y-2">
              <HelpCircle className="w-8 h-8 text-amber-700 mx-auto" />
              <h3 className="font-serif font-bold text-amber-950 text-sm">No matching questions found</h3>
              <p className="text-xs text-stone-600">Try searching for keywords like "Dissolve", "Transit", or "Vijayawada".</p>
            </div>
          ) : (
            filteredCategories.map((cat) => {
              if (!cat) return null;
              const Icon = cat.icon;
              return (
                <div key={cat.id} className="bg-white rounded-2xl border border-amber-200/90 p-5 shadow-2xs space-y-4">
                  <div className="flex items-center gap-2.5 pb-3 border-b border-amber-100">
                    <div className={`p-2 rounded-xl border ${cat.badgeColor}`}>
                      <Icon className="w-5 h-5" />
                    </div>
                    <h3 className="font-serif font-bold text-amber-950 text-base">{cat.name}</h3>
                  </div>

                  <div className="space-y-3">
                    {cat.questions.map((q, idx) => {
                      const key = `${cat.id}-${idx}`;
                      const isExpanded = !!expandedFaqs[key];

                      return (
                        <div
                          key={key}
                          className="rounded-xl border border-stone-200 overflow-hidden transition-colors"
                        >
                          <button
                            onClick={() => toggleFaq(key)}
                            className="w-full p-4 text-left text-xs font-bold text-amber-950 hover:bg-amber-50/60 flex items-center justify-between gap-3 transition-colors cursor-pointer"
                          >
                            <span>{q.q}</span>
                            <ChevronDown
                              className={`w-4 h-4 text-amber-800 shrink-0 transition-transform duration-200 ${
                                isExpanded ? 'rotate-180' : ''
                              }`}
                            />
                          </button>

                          {isExpanded && (
                            <div className="p-4 bg-stone-50/80 border-t border-stone-200 text-xs text-stone-700 leading-relaxed">
                              {q.a}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </section>

      {/* Still Have Questions CTA */}
      <section className="bg-gradient-to-r from-amber-950 via-stone-900 to-amber-900 text-amber-50 rounded-3xl p-8 text-center space-y-4 shadow-xl border border-amber-800/50">
        <div className="w-12 h-12 bg-amber-500/20 text-amber-300 rounded-2xl flex items-center justify-center mx-auto border border-amber-500/30">
          <MessageSquare className="w-6 h-6" />
        </div>
        <div className="max-w-md mx-auto space-y-1">
          <h3 className="text-xl font-serif font-bold text-amber-100">Need Custom Idol Specifications?</h3>
          <p className="text-xs text-amber-200/80">
            Talk directly with our Vijayawada master artisans on WhatsApp for custom size bookings (1ft to 6ft).
          </p>
        </div>
        <div className="flex justify-center gap-3 pt-2">
          <button
            onClick={() => onNavigate('contact')}
            className="px-5 py-2.5 bg-amber-500 hover:bg-amber-400 text-stone-950 font-bold text-xs rounded-xl transition-all cursor-pointer shadow-md"
          >
            Contact Vijayawada Artisans
          </button>
        </div>
      </section>
    </div>
  );
};
