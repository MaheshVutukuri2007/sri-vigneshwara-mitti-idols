import React, { useState } from 'react';
import { Phone, Mail, MapPin, Shield, Truck, Sparkles, MessageSquare, Heart, HelpCircle, ChevronDown, Leaf, Droplets, PackageCheck } from 'lucide-react';
import { Logo } from './Logo';

interface FooterProps {
  onNavigate: (tab: string) => void;
}

const faqs = [
  {
    id: 'care',
    categoryName: 'Clay Idol Care & Visarjan',
    icon: Droplets,
    badgeColor: 'bg-blue-500/10 text-blue-400 border-blue-500/20',
    questions: [
      {
        q: 'How should I store and care for my Mitti Idol before Puja?',
        a: 'Keep your handcrafted clay idol in a clean, dry, shaded area away from direct sunlight, rain, or dampness. Use a soft, dry cloth or gentle duster to wipe off dust. Avoid touching with wet hands or applying liquid sprays until the sacred Vinayaka Chavithi Puja day.',
      },
      {
        q: 'How does the home Visarjan process work with pure Mitti?',
        a: 'Fill a large bucket, tub, or garden container with clean water and submerge the idol. Made from 100% unbaked Krishna river silt, the idol dissolves completely within 45 to 60 minutes. You can safely pour the nutrient-rich sacred soil water into your home garden plants or Tulsi pot!',
      },
    ],
  },
  {
    id: 'shipping',
    categoryName: 'Shipping Safety & Transit Guarantee',
    icon: PackageCheck,
    badgeColor: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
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
    id: 'eco',
    categoryName: 'Eco-Friendly Benefits & Pure Materials',
    icon: Leaf,
    badgeColor: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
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

export const Footer: React.FC<FooterProps> = ({ onNavigate }) => {
  const [openFaq, setOpenFaq] = useState<string | null>('care-0');

  const toggleFaq = (key: string) => {
    setOpenFaq(openFaq === key ? null : key);
  };
  return (
    <footer className="bg-stone-950 text-stone-300 pt-16 pb-10 border-t border-stone-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Features highlights bar */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 pb-12 border-b border-stone-800 mb-12">
          <div className="flex items-start gap-4 p-4 rounded-2xl bg-stone-900/90 border border-stone-800">
            <div className="w-10 h-10 rounded-xl bg-orange-600/20 text-orange-400 flex items-center justify-center shrink-0 border border-orange-500/30">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h4 className="font-bold text-amber-200 text-xs uppercase tracking-wider">100% Eco Clay Mitti</h4>
              <p className="text-[11px] text-stone-400 mt-1">Crafted with pure natural unbaked mitti that dissolves cleanly at home.</p>
            </div>
          </div>

          <div className="flex items-start gap-4 p-4 rounded-2xl bg-stone-900/90 border border-stone-800">
            <div className="w-10 h-10 rounded-xl bg-orange-600/20 text-orange-400 flex items-center justify-center shrink-0 border border-orange-500/30">
              <Truck className="w-5 h-5" />
            </div>
            <div>
              <h4 className="font-bold text-amber-200 text-xs uppercase tracking-wider">Shockproof Crate</h4>
              <p className="text-[11px] text-stone-400 mt-1">Packed in eco-safe cushioned crates for guaranteed zero-breakage arrival.</p>
            </div>
          </div>

          <div className="flex items-start gap-4 p-4 rounded-2xl bg-stone-900/90 border border-stone-800">
            <div className="w-10 h-10 rounded-xl bg-orange-600/20 text-orange-400 flex items-center justify-center shrink-0 border border-orange-500/30">
              <Shield className="w-5 h-5" />
            </div>
            <div>
              <h4 className="font-bold text-amber-200 text-xs uppercase tracking-wider">Verified Direct UPI</h4>
              <p className="text-[11px] text-stone-400 mt-1">Pay via Google Pay, PhonePe, Paytm or UPI with instant admin verification.</p>
            </div>
          </div>

          <div className="flex items-start gap-4 p-4 rounded-2xl bg-stone-900/90 border border-stone-800">
            <div className="w-10 h-10 rounded-xl bg-orange-600/20 text-orange-400 flex items-center justify-center shrink-0 border border-orange-500/30">
              <MessageSquare className="w-5 h-5" />
            </div>
            <div>
              <h4 className="font-bold text-amber-200 text-xs uppercase tracking-wider">WhatsApp Artisans</h4>
              <p className="text-[11px] text-stone-400 mt-1">Get live photos of your idol before dispatch directly on WhatsApp.</p>
            </div>
          </div>
        </div>

        {/* Frequently Asked Questions Section */}
        <div className="pb-12 border-b border-stone-800 mb-12">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
            <div className="space-y-1">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold bg-amber-500/10 text-amber-300 border border-amber-500/20">
                <HelpCircle className="w-3.5 h-3.5 text-amber-400" /> Devotee Guide & FAQs
              </span>
              <h3 className="text-xl sm:text-2xl font-serif font-bold text-amber-100">
                Frequently Asked Questions
              </h3>
              <p className="text-xs text-stone-400 max-w-xl">
                Everything you need to know about caring for pure mitti idols, safe shipping packaging, and eco-friendly home Visarjan.
              </p>
            </div>

            <button
              onClick={() => onNavigate('contact')}
              className="self-start sm:self-auto text-xs text-amber-300 hover:text-white font-bold px-4 py-2 rounded-xl bg-stone-900 hover:bg-stone-800 border border-amber-500/30 transition-all cursor-pointer"
            >
              Have More Questions? Contact Artisans
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {faqs.map((cat) => {
              const CategoryIcon = cat.icon;
              return (
                <div
                  key={cat.id}
                  className="bg-stone-900/80 rounded-2xl p-4 sm:p-5 border border-stone-800 hover:border-amber-500/30 transition-all flex flex-col space-y-4"
                >
                  <div className="flex items-center gap-3 pb-3 border-b border-stone-800">
                    <div className={`p-2 rounded-xl border ${cat.badgeColor}`}>
                      <CategoryIcon className="w-5 h-5" />
                    </div>
                    <h4 className="font-serif font-bold text-amber-200 text-sm">
                      {cat.categoryName}
                    </h4>
                  </div>

                  <div className="space-y-3 flex-1">
                    {cat.questions.map((faq, idx) => {
                      const faqKey = `${cat.id}-${idx}`;
                      const isOpen = openFaq === faqKey;

                      return (
                        <div
                          key={faqKey}
                          className="rounded-xl bg-stone-950/60 border border-stone-800/80 overflow-hidden transition-colors"
                        >
                          <button
                            onClick={() => toggleFaq(faqKey)}
                            className="w-full p-3 text-left text-xs font-bold text-stone-200 hover:text-amber-300 flex items-center justify-between gap-2 transition-colors cursor-pointer"
                          >
                            <span>{faq.q}</span>
                            <ChevronDown
                              className={`w-4 h-4 text-amber-400 shrink-0 transition-transform duration-200 ${
                                isOpen ? 'rotate-180' : ''
                              }`}
                            />
                          </button>

                          {isOpen && (
                            <div className="px-3 pb-3 pt-1 text-[11px] text-stone-400 leading-relaxed border-t border-stone-800/50 bg-stone-900/40">
                              {faq.a}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Brand Info */}
          <div className="space-y-4">
            <Logo onClick={() => onNavigate('home')} size="md" />
            <p className="text-xs text-amber-300/80 leading-relaxed">
              Bringing traditional artisan eco mitti craftsmanship straight to your home. 100% Biodegradable, sanctified, and handcrafted with devotion.
            </p>
            <div className="pt-2">
              <a
                href="https://wa.me/919390538027?text=Hello%20Sri%20Vigneshwara%20Mitti%20Idols,%20I%20have%20an%20inquiry%20about%20Ganesh%20Idols."
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold px-4 py-2 rounded-full transition-colors shadow-sm"
              >
                <MessageSquare className="w-4 h-4" /> Chat on WhatsApp
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="font-serif font-bold text-amber-300 text-base mb-4">Quick Links</h3>
            <ul className="space-y-2 text-xs text-amber-200/80">
              <li>
                <button onClick={() => onNavigate('shop')} className="hover:text-amber-400 transition-colors">
                  Our Products
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('faq')} className="hover:text-amber-400 transition-colors text-amber-300 font-bold">
                  FAQ & Immersion Tutorial
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('about')} className="hover:text-amber-400 transition-colors">
                  Artisans & Eco Promise
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('contact')} className="hover:text-amber-400 transition-colors">
                  Contact Us & Custom Orders
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('orders')} className="hover:text-amber-400 transition-colors">
                  Track My Order Status
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('admin-login')} className="hover:text-amber-400 transition-colors text-amber-400 font-semibold">
                  Admin Portal Login
                </button>
              </li>
            </ul>
          </div>

          {/* Customer Policies */}
          <div>
            <h3 className="font-serif font-bold text-amber-300 text-base mb-4">Store Policies</h3>
            <ul className="space-y-2 text-xs text-amber-200/80">
              <li>
                <button onClick={() => onNavigate('shipping-policy')} className="hover:text-amber-400 transition-colors">
                  Shipping & Packaging Policy
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('refund-policy')} className="hover:text-amber-400 transition-colors">
                  Refund & Replacement Policy
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('privacy-policy')} className="hover:text-amber-400 transition-colors">
                  Privacy Policy
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('terms')} className="hover:text-amber-400 transition-colors">
                  Terms & Conditions
                </button>
              </li>
            </ul>
          </div>

          {/* Contact & Store Location Details */}
          <div>
            <h3 className="font-serif font-bold text-amber-300 text-base mb-4">📍 Visit Store</h3>
            <ul className="space-y-3 text-xs text-amber-200/80">
              <li className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                <span>D.No. 73-1-5, MG Road, Patamata, Opp. High School Road Bus Stop, Vijayawada - 520010</span>
              </li>
              <li>
                <a
                  href="https://www.google.com/maps/search/?api=1&query=D.No.+73-1-5,+MG+Road,+Patamata,+Vijayawada"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 text-amber-300 hover:text-amber-100 font-bold underline text-[11px]"
                >
                  <MapPin className="w-3.5 h-3.5" /> Get Google Maps Directions
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-amber-400 shrink-0" />
                <span>+91 9390538027</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-amber-400 shrink-0" />
                <span>mahesh.vutukuri2647@gmail.com</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-amber-900/60 flex flex-col sm:flex-row items-center justify-between text-xs text-amber-400/80 gap-4">
          <p>© 2026 Sri Vigneshwara Mitti Idols. Built with devotion and pure craftsmanship.</p>
          <div className="flex items-center gap-4">
            <span>Google Pay</span>
            <span>•</span>
            <span>PhonePe</span>
            <span>•</span>
            <span>Paytm</span>
            <span>•</span>
            <span>UPI QR</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
