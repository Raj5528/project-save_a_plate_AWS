import { Link } from 'react-router-dom';
import { Utensils, Heart, ShieldCheck } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-[#1B4332] text-emerald-100/80 border-t border-emerald-900/60 mt-16">
      <div className="max-w-7xl mx-auto px-6 py-12 grid md:grid-cols-12 gap-8">
        {/* Brand & Mission */}
        <div className="md:col-span-5 space-y-3">
          <Link to="/" className="flex items-center gap-2.5 text-xl font-extrabold text-white">
            <span className="w-8 h-8 rounded-full bg-[#2E6F40] text-white flex items-center justify-center">
              <Utensils className="w-4 h-4" />
            </span>
            Save a Plate
          </Link>
          <p className="text-sm leading-relaxed max-w-sm">
            Connecting local dhabas, restaurants, and community kitchens with verified NGOs across India—combining simple AI prep planning with zero-cost surplus food rescue.
          </p>
          <p className="text-xs text-emerald-300/90 flex items-center gap-1.5 pt-1">
            <ShieldCheck className="w-4 h-4 shrink-0" />
            Aligned with FSSAI Safe Surplus Food Distribution Guidelines
          </p>
        </div>

        {/* Quick Links */}
        <div className="md:col-span-3 space-y-2.5 text-sm">
          <h4 className="font-bold text-white uppercase tracking-wider text-xs">Platform</h4>
          <ul className="space-y-2">
            <li><Link to="/" className="hover:text-white transition">Home</Link></li>
            <li><a href="/#how-it-works" className="hover:text-white transition">How It Works</a></li>
            <li><a href="/#for-businesses" className="hover:text-white transition">For Kitchens & Dhabas</a></li>
            <li><a href="/#for-ngos" className="hover:text-white transition">For NGOs</a></li>
          </ul>
        </div>

        {/* Get Started */}
        <div className="md:col-span-4 space-y-3 text-sm">
          <h4 className="font-bold text-white uppercase tracking-wider text-xs">Join the Rescue Network</h4>
          <p className="text-xs leading-relaxed">
            Have safe surplus meals tonight or run a local food-distribution group? Sign up in under a minute.
          </p>
          <div className="flex flex-wrap gap-3 pt-1">
            <Link
              to="/auth?mode=register&role=business"
              className="px-4 py-2 rounded-xl bg-[#2E6F40] hover:bg-[#235631] text-white text-xs font-bold transition"
            >
              Register Kitchen
            </Link>
            <Link
              to="/auth?mode=register&role=ngo"
              className="px-4 py-2 rounded-xl bg-[#8C5319] hover:bg-[#704112] text-white text-xs font-bold transition"
            >
              Register NGO
            </Link>
          </div>
        </div>
      </div>

      <div className="border-t border-white/10 py-4 px-6 text-center text-xs text-emerald-200/60 flex flex-col sm:flex-row items-center justify-center gap-1">
        <span>© {new Date().getFullYear()} Save a Plate. Built with</span>
        <Heart className="w-3.5 h-3.5 text-amber-300 inline mx-0.5" />
        <span>to reduce food waste and feed communities.</span>
      </div>
    </footer>
  );
}