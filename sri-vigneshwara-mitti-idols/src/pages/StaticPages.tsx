import React, { useState } from 'react';
import { Mail, Phone, MapPin, Send, CheckCircle2, ShieldCheck, Sparkles } from 'lucide-react';
import { sendContactMessage } from '../services/db';

export const AboutPage: React.FC = () => {
  return (
    <div className="max-w-4xl mx-auto px-4 py-12 space-y-8">
      <div className="text-center space-y-3">
        <div className="w-16 h-16 rounded-full bg-amber-800 text-white flex items-center justify-center font-bold text-3xl mx-auto shadow-md">
          ॐ
        </div>
        <h1 className="text-3xl sm:text-4xl font-serif font-bold text-amber-950">
          About Sri Vigneshwara Mitti Idols
        </h1>
        <p className="text-sm text-amber-800 max-w-xl mx-auto font-sans">
          Preserving Sacred Indian Tradition & Eco-Friendly Mitti Artistry Since 2012
        </p>
      </div>

      <div className="bg-white p-8 rounded-3xl border border-amber-200/80 shadow-xs space-y-6 text-xs sm:text-sm text-amber-900/90 leading-relaxed">
        <p>
          At <strong>Sri Vigneshwara Mitti Idols</strong>, our journey began with a singular mission: to provide devotees across India with sanctified, 100% biodegradable eco-friendly Ganesha idols made from pure river mitti that respects Mother Earth while honoring traditional Vedic rituals.
        </p>
        <p>
          Every idol is sculpted by generational artisans using unbaked organic river clay (shadu mitti) and painted exclusively with water-based natural organic dyes and 24k gold leaf foil work. When immersed in water, our clay idols dissolve completely within 45 to 60 minutes, leaving zero toxic silt behind.
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-amber-100">
          <div className="p-4 bg-amber-50 rounded-2xl border border-amber-200">
            <h4 className="font-serif font-bold text-amber-950 text-base mb-1">Our Eco Commitment</h4>
            <p className="text-xs">Zero plaster of paris (PoP), zero synthetic enamel paint. Safe for home bucket immersion & garden soil enrichment.</p>
          </div>
          <div className="p-4 bg-amber-50 rounded-2xl border border-amber-200">
            <h4 className="font-serif font-bold text-amber-950 text-base mb-1">Safe Crate Delivery</h4>
            <p className="text-xs">Custom engineered wooden frame shockproof crates ensure your idol reaches your doorway in immaculate condition.</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export const ContactPage: React.FC = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    await sendContactMessage({ name, email, phone, subject, message });
    setSubmitted(true);
    setLoading(false);
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-12 space-y-8">
      <div className="text-center space-y-2">
        <h1 className="text-3xl font-serif font-bold text-amber-950">Contact Us & Custom Orders</h1>
        <p className="text-xs text-amber-800">We are happy to answer any questions or prepare custom size idol bookings</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="bg-white p-6 rounded-2xl border border-amber-200/80 shadow-xs space-y-6">
          <h3 className="font-serif font-bold text-amber-950 text-lg">Store Info</h3>
          <ul className="space-y-4 text-xs text-amber-900">
            <li className="flex items-start gap-3">
              <MapPin className="w-5 h-5 text-amber-800 shrink-0 mt-0.5" />
              <div>
                <strong className="block text-amber-950">Vijayawada Store:</strong>
                <span>D.No. 73-1-5, MG Road, Patamata, Opp. High School Road Bus Stop, Vijayawada - 520010</span>
                <a
                  href="https://www.google.com/maps/search/?api=1&query=D.No.+73-1-5,+MG+Road,+Patamata,+Vijayawada"
                  target="_blank"
                  rel="noreferrer"
                  className="mt-1.5 inline-flex items-center gap-1.5 px-3 py-1 bg-amber-100 text-amber-900 hover:bg-amber-200 text-[11px] font-bold rounded-lg border border-amber-300 transition-colors"
                >
                  <MapPin className="w-3.5 h-3.5 text-amber-800" />
                  <span>Open in Google Maps</span>
                </a>
              </div>
            </li>
            <li className="flex items-center gap-3">
              <Phone className="w-5 h-5 text-amber-800 shrink-0" />
              <div>
                <strong className="block text-amber-950">Call & WhatsApp:</strong>
                <span>+91 9390538027</span>
              </div>
            </li>
            <li className="flex items-center gap-3">
              <Mail className="w-5 h-5 text-amber-800 shrink-0" />
              <div>
                <strong className="block text-amber-950">Email:</strong>
                <span>mahesh.vutukuri2647@gmail.com</span>
              </div>
            </li>
          </ul>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-amber-200/80 shadow-xs">
          {submitted ? (
            <div className="text-center py-8 space-y-3">
              <CheckCircle2 className="w-12 h-12 text-emerald-600 mx-auto" />
              <h3 className="font-serif font-bold text-amber-950 text-lg">Message Sent!</h3>
              <p className="text-xs text-amber-800">Our artisans will review your inquiry and get back to you within 2 hours.</p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <h3 className="font-serif font-bold text-amber-950 text-lg">Send Inquiry</h3>
              <input
                type="text"
                required
                placeholder="Your Name *"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full bg-stone-50 border border-amber-200 rounded-xl p-2.5 text-xs"
              />
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="email"
                  required
                  placeholder="Email Address *"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="bg-stone-50 border border-amber-200 rounded-xl p-2.5 text-xs"
                />
                <input
                  type="tel"
                  required
                  placeholder="Phone Number *"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="bg-stone-50 border border-amber-200 rounded-xl p-2.5 text-xs"
                />
              </div>
              <input
                type="text"
                required
                placeholder="Subject (e.g. Custom 24-inch Clay Idol Inquiry)"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className="w-full bg-stone-50 border border-amber-200 rounded-xl p-2.5 text-xs"
              />
              <textarea
                required
                rows={3}
                placeholder="Your detailed message..."
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className="w-full bg-stone-50 border border-amber-200 rounded-xl p-2.5 text-xs"
              />
              <button
                type="submit"
                disabled={loading}
                className="w-full bg-amber-800 hover:bg-amber-900 text-white font-bold py-3 rounded-xl text-xs flex items-center justify-center gap-2 shadow-md"
              >
                <Send className="w-4 h-4" /> Send Message
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

export const ShippingPolicyPage: React.FC = () => (
  <div className="max-w-4xl mx-auto px-4 py-12 space-y-6 text-xs sm:text-sm text-amber-900/90">
    <h1 className="text-3xl font-serif font-bold text-amber-950">Shipping & Packaging Policy</h1>
    <div className="bg-white p-6 rounded-2xl border border-amber-200 space-y-4 leading-relaxed">
      <div className="p-4 bg-emerald-50 border border-emerald-300 rounded-xl text-emerald-950 font-bold flex items-center gap-3">
        <span className="text-2xl">🚚</span>
        <div>
          <h3 className="text-sm font-bold">100% FREE Door Delivery All Over Vijayawada</h3>
          <p className="text-xs font-normal text-emerald-800">We offer completely FREE doorstep delivery for all Ganesh idols across every location in Vijayawada (Benz Circle, MG Road, One Town, Patamata, Auto Nagar, Governorpet, Tadepalli, Bhavanipuram, Penamaluru, etc.) with zero shipping fees.</p>
        </div>
      </div>

      <h3 className="font-bold text-amber-950 text-base">Shockproof Eco Crate Packaging</h3>
      <p>All eco-friendly clay Ganesh idols are enclosed in custom-molded shock-absorbent foam beds inside reinforced wooden frames to withstand transit without any damage.</p>

      <h3 className="font-bold text-amber-950 text-base">Delivery Timelines in Vijayawada</h3>
      <p>Local Vijayawada orders are fulfilled within 24 to 48 hours (Same-Day Express delivery is also available for urgent festive bookings).</p>
    </div>
  </div>
);

export const RefundPolicyPage: React.FC = () => (
  <div className="max-w-4xl mx-auto px-4 py-12 space-y-6 text-xs sm:text-sm text-amber-900/90">
    <h1 className="text-3xl font-serif font-bold text-amber-950">Refund & Replacement Policy</h1>
    <div className="bg-white p-6 rounded-2xl border border-amber-200 space-y-4 leading-relaxed">
      <h3 className="font-bold text-amber-950 text-base">Damage Replacement Guarantee</h3>
      <p>If your idol arrives damaged or broken during transit, notify us on WhatsApp (+91 98765 43210) within 24 hours of delivery with an unboxing video/photo. We will immediately dispatch a free replacement idol or issue a 100% full refund.</p>
    </div>
  </div>
);

export const PrivacyPolicyPage: React.FC = () => (
  <div className="max-w-4xl mx-auto px-4 py-12 space-y-6 text-xs sm:text-sm text-amber-900/90">
    <h1 className="text-3xl font-serif font-bold text-amber-950">Privacy Policy</h1>
    <div className="bg-white p-6 rounded-2xl border border-amber-200 space-y-4 leading-relaxed">
      <p>We respect your privacy. Personal data including name, shipping address, and phone number is strictly used for fulfilling orders and sending WhatsApp tracking updates. We never share or sell customer data.</p>
    </div>
  </div>
);

export const TermsPage: React.FC = () => (
  <div className="max-w-4xl mx-auto px-4 py-12 space-y-6 text-xs sm:text-sm text-amber-900/90">
    <h1 className="text-3xl font-serif font-bold text-amber-950">Terms & Conditions</h1>
    <div className="bg-white p-6 rounded-2xl border border-amber-200 space-y-4 leading-relaxed">
      <p>By placing an order on Sri Vigneshwara Mitti Idols, you agree to our payment verification terms and delivery guidelines. Handcrafted clay products may feature slight natural color shade variations.</p>
    </div>
  </div>
);
