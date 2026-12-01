import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api';
import { playSoothingChime } from '../utils/sound';
import {
  Leaf,
  Users,
  BarChart3,
  Store,
  PackagePlus,
  HeartHandshake,
  CheckCircle2,
  ArrowRight,
  PlayCircle,
  Utensils,
  Play,
  X,
} from 'lucide-react';

function AnimatedStat({ target = 0, suffix = '', decimals = 0, trigger }) {
  const [displayValue, setDisplayValue] = useState(0);

  useEffect(() => {
    if (!trigger) return;

    const end = Number(target) || 0;
    if (end === 0) {
      setDisplayValue(0);
      return;
    }

    let frameId;
    const duration = 1400; // 1.4s smooth count-up
    const startTime = performance.now();

    const step = (now) => {
      const progress = Math.min((now - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = end * eased;

      setDisplayValue(
        decimals > 0 ? Number(current.toFixed(decimals)) : Math.round(current)
      );

      if (progress < 1) {
        frameId = requestAnimationFrame(step);
      }
    };

    frameId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frameId);
  }, [target, trigger, decimals]);

  return (
    <span>
      {displayValue.toLocaleString()}
      {suffix}
    </span>
  );
}

export default function LandingPage() {
  const [impact, setImpact] = useState({
    total_food_rescued_kg: 0,
    estimated_meals_provided: 0,
    co2_emissions_prevented_kg: 0,
    completed_pickups: 0,
  });
  const [showVideoModal, setShowVideoModal] = useState(false);
  const [hasScrolledToImpact, setHasScrolledToImpact] = useState(false);
  const impactRef = useRef(null);

  useEffect(() => {
    api
      .get('/donations/impact')
      .then((res) => {
        if (res.data) {
          setImpact({
            total_food_rescued_kg: Number(res.data.total_food_rescued_kg) || 0,
            estimated_meals_provided: Number(res.data.estimated_meals_provided) || 0,
            co2_emissions_prevented_kg: Number(res.data.co2_emissions_prevented_kg) || 0,
            completed_pickups: Number(res.data.completed_pickups) || 0,
          });
        }
      })
      .catch(() => {});
  }, []);

  // Trigger count-up animation only when user scrolls to the impact strip
  useEffect(() => {
    const el = impactRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setHasScrolledToImpact(true);
          observer.disconnect();
        }
      },
      { threshold: 0.35 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Close video modal when pressing Escape
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') setShowVideoModal(false);
    };
    if (showVideoModal) {
      window.addEventListener('keydown', handleKeyDown);
    }
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [showVideoModal]);

  return (
    <div className="bg-[#F8F9F4] text-slate-800 font-sans">
      {/* 1. HERO SECTION */}
      <section className="max-w-7xl mx-auto px-6 pt-10 pb-16">
        <div className="bg-[#EEF3E7] rounded-3xl overflow-hidden shadow-sm border border-[#DCE6D0] grid lg:grid-cols-12 items-center transition-all duration-500 hover:shadow-md">
          {/* Left Content Column */}
          <div className="lg:col-span-7 p-8 md:p-14 space-y-6">
            <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white text-[#2E6F40] text-xs font-semibold shadow-xs border border-[#DCE6D0] transition-transform duration-300 hover:scale-105">
              <Leaf className="w-3.5 h-3.5" /> Food • People • Sustainability
            </span>

            <h1 className="text-4xl md:text-5xl lg:text-[54px] font-extrabold tracking-tight text-[#1B4332] leading-[1.12]">
              Reduce Food Waste. <br />
              Feed More People.
            </h1>

            <p className="text-base md:text-lg text-slate-600 max-w-xl leading-relaxed">
              Save a Plate connects local restaurants, cafés, and community kitchens with verified NGOs to rescue safe surplus food—backed by simple AI demand planning to prevent overcooking in the first place.
            </p>

            {/* Primary & Secondary CTAs */}
            <div className="flex flex-wrap items-center gap-4 pt-2">
              <Link
                to="/auth?mode=register"
                onClick={playSoothingChime}
                className="group inline-flex items-center gap-2 bg-[#2E6F40] hover:bg-[#235631] text-white px-7 py-3.5 rounded-xl font-semibold shadow-sm hover:shadow-md hover:-translate-y-0.5 active:translate-y-0 transition-all duration-300 ease-out"
              >
                Get Started <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1" />
              </Link>
              <a
                href="#how-it-works"
                className="inline-flex items-center gap-2 bg-white hover:bg-emerald-50/60 text-[#1B4332] border border-[#CBD8BE] px-6 py-3.5 rounded-xl font-semibold hover:-translate-y-0.5 transition-all duration-300 ease-out"
              >
                <PlayCircle className="w-4 h-4 text-[#2E6F40]" /> See How It Works
              </a>
            </div>

            {/* 3 Mini Value Highlights */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-6 border-t border-[#DCE6D0]">
              <div className="group flex items-start gap-2.5 p-2 rounded-xl hover:bg-white/60 transition-colors duration-300">
                <div className="p-2 bg-white rounded-lg text-[#2E6F40] shadow-2xs transition-transform duration-300 group-hover:scale-110">
                  <Leaf className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-sm font-bold text-[#1B4332]">Less Food Waste</p>
                  <p className="text-xs text-slate-500">Prevent overproduction</p>
                </div>
              </div>

              <div className="group flex items-start gap-2.5 p-2 rounded-xl hover:bg-white/60 transition-colors duration-300">
                <div className="p-2 bg-white rounded-lg text-[#2E6F40] shadow-2xs transition-transform duration-300 group-hover:scale-110">
                  <Users className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-sm font-bold text-[#1B4332]">More People Fed</p>
                  <p className="text-xs text-slate-500">Connect with verified NGOs</p>
                </div>
              </div>

              <div className="group flex items-start gap-2.5 p-2 rounded-xl hover:bg-white/60 transition-colors duration-300">
                <div className="p-2 bg-white rounded-lg text-[#2E6F40] shadow-2xs transition-transform duration-300 group-hover:scale-110">
                  <BarChart3 className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-sm font-bold text-[#1B4332]">Easy Kitchen Prep</p>
                  <p className="text-xs text-slate-500">Simple AI usage forecasts</p>
                </div>
              </div>
            </div>
          </div>

          {/* Right Visual Column */}
          <div className="group lg:col-span-5 h-full bg-[#243B2E] text-white p-8 md:p-10 flex flex-col justify-between relative min-h-[380px]">
            <div className="flex justify-between items-start">
              <span className="bg-white/15 backdrop-blur-xs text-emerald-100 text-xs font-semibold px-3 py-1 rounded-full">
                Live Community Network
              </span>
              <div className="text-right font-serif italic text-amber-200/90 text-lg leading-snug">
                “Good food <br /> shouldn’t go <br /> to waste ♥”
              </div>
            </div>

            {/* Eco Meal Box Illustration Card with Gentle Float on Hover */}
            <div className="my-8 bg-[#D8B892] text-[#2C1E12] rounded-2xl p-6 shadow-lg border-2 border-[#E6CCB2] -rotate-1 group-hover:rotate-0 group-hover:-translate-y-1.5 transition-all duration-500 ease-out">
              <div className="flex items-center justify-between border-b border-[#B9966E] pb-3 mb-3">
                <div className="flex items-center gap-2 font-extrabold text-[#1B4332]">
                  <Utensils className="w-5 h-5" /> Save a Plate
                </div>
                <span className="text-xs font-bold bg-[#1B4332] text-white px-2.5 py-0.5 rounded-full">
                  Ready for Pickup
                </span>
              </div>
              <p className="font-bold text-base">Fresh Surplus Meals — 18 kg</p>
              <p className="text-xs text-[#4A3520] mt-1">
                Packed safely & verified for immediate NGO collection before 10:00 PM
              </p>
            </div>

            <div className="flex items-center justify-between text-xs text-emerald-100/80 pt-2 border-t border-white/10">
              <span>Zero-cost redistribution for NGOs</span>
              <span>100% Verified Partners</span>
            </div>
          </div>
        </div>
      </section>

      {/* 2. HOW SAVE A PLATE WORKS (4-Step Flow + Video Button) */}
      <section id="how-it-works" className="max-w-7xl mx-auto px-6 py-12">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <h2 className="text-3xl font-extrabold text-[#1B4332]">How Save a Plate Works</h2>
          <p className="text-slate-600 mt-2">
            Designed so any restaurant owner or NGO volunteer can use it in minutes—no technical training required.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            {
              step: '1',
              icon: Store,
              title: 'Sign Up',
              desc: 'Restaurants, cafés, and local NGOs create a free account in under a minute.',
            },
            {
              step: '2',
              icon: BarChart3,
              title: 'Predict & Plan',
              desc: 'Check simple daily food usage estimates to avoid over-preparing.',
            },
            {
              step: '3',
              icon: PackagePlus,
              title: 'List Excess Food',
              desc: 'Have extra safe food left? Post quantity and pickup time in two clicks.',
            },
            {
              step: '4',
              icon: HeartHandshake,
              title: 'Donate & Feed',
              desc: 'Verified NGOs claim the pickup and distribute meals to people in need.',
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.step}
                className="group bg-white rounded-2xl p-6 border border-slate-200/80 shadow-2xs hover:shadow-md hover:-translate-y-1.5 hover:border-[#BFD1B0] transition-all duration-300 ease-out flex items-start gap-4"
              >
                <div className="w-12 h-12 rounded-xl bg-[#EEF3E7] text-[#2E6F40] flex items-center justify-center shrink-0 transition-transform duration-300 group-hover:scale-110 group-hover:bg-[#2E6F40] group-hover:text-white">
                  <Icon className="w-6 h-6" />
                </div>
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-[#2E6F40]">
                    Step {item.step}
                  </span>
                  <h3 className="text-lg font-bold text-[#1B4332]">{item.title}</h3>
                  <p className="text-sm text-slate-600 mt-1 leading-relaxed">{item.desc}</p>
                </div>
              </div>
            );
          })}
        </div>

        {/* Centered "Watch How It Works" Video Trigger Button */}
        <div className="flex justify-center mt-10">
          <button
            type="button"
            onClick={() => setShowVideoModal(true)}
            className="group inline-flex items-center gap-3 bg-white hover:bg-[#EEF3E7] text-[#1B4332] border border-[#BFD1B0] px-6 py-3.5 rounded-full font-bold text-sm shadow-xs hover:shadow-md hover:-translate-y-0.5 transition-all duration-300 cursor-pointer"
          >
            <span className="w-8 h-8 rounded-full bg-[#2E6F40] text-white flex items-center justify-center group-hover:scale-105 transition-transform">
              <Play className="w-3.5 h-3.5 fill-current ml-0.5" />
            </span>
            <span>Watch How It Works</span>
            <span className="text-xs font-semibold text-[#2E6F40] bg-[#EEF3E7] group-hover:bg-white px-2.5 py-0.5 rounded-full transition">
              15s Video
            </span>
          </button>
        </div>
      </section>

      {/* 3. TWO CORE PILLARS (Sage Green Card + Warm Kraft Tan Card) */}
      <section className="max-w-7xl mx-auto px-6 py-8">
        <div className="grid md:grid-cols-2 gap-8">
          {/* Left Card: AI Demand Prediction */}
          <div
            id="for-businesses"
            className="bg-[#EEF3E7] border border-[#DCE6D0] rounded-3xl p-8 md:p-10 flex flex-col justify-between hover:-translate-y-1.5 hover:shadow-md transition-all duration-300 ease-out"
          >
            <div className="space-y-4">
              <span className="inline-block bg-white text-[#2E6F40] text-xs font-bold px-3 py-1 rounded-full">
                Prevention First
              </span>
              <h3 className="text-2xl md:text-3xl font-extrabold text-[#1B4332]">
                Predict. Plan. Prevent Waste.
              </h3>
              <p className="text-slate-600 text-sm md:text-base leading-relaxed">
                Whether you run a modern café with monthly sales sheets or a small local kitchen starting fresh, get easy-to-read daily cooking estimates.
              </p>
              <ul className="space-y-2.5 pt-2 text-sm font-medium text-[#1B4332]">
                <li className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-5 h-5 text-[#2E6F40] shrink-0" />
                  Easy visual charts of expected daily food demand
                </li>
                <li className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-5 h-5 text-[#2E6F40] shrink-0" />
                  Upload past monthly CSV or start immediately by kitchen size
                </li>
                <li className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-5 h-5 text-[#2E6F40] shrink-0" />
                  Simple ingredient stock & restock reminders
                </li>
              </ul>
            </div>

            <div className="pt-8">
              <Link
                to="/auth?mode=register&role=business"
                onClick={playSoothingChime}
                className="group inline-flex items-center gap-2 text-sm font-bold text-[#2E6F40] hover:text-[#1B4332] transition-colors"
              >
                Join as a Restaurant / Café <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1.5" />
              </Link>
            </div>
          </div>

          {/* Right Card: NGO Surplus Food Redistribution */}
          <div
            id="for-ngos"
            className="bg-[#F5EBE0] border border-[#E6D5C3] rounded-3xl p-8 md:p-10 flex flex-col justify-between hover:-translate-y-1.5 hover:shadow-md transition-all duration-300 ease-out"
          >
            <div className="space-y-4">
              <span className="inline-block bg-white text-[#8C5319] text-xs font-bold px-3 py-1 rounded-full">
                Community Redistribution
              </span>
              <h3 className="text-2xl md:text-3xl font-extrabold text-[#3D2610]">
                Give Excess Food a Meaningful Purpose.
              </h3>
              <p className="text-slate-700 text-sm md:text-base leading-relaxed">
                When unexpected surplus happens, don’t let good meals end up in the bin. Connect directly with verified local NGOs and food rescue volunteers.
              </p>
              <ul className="space-y-2.5 pt-2 text-sm font-medium text-[#3D2610]">
                <li className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-5 h-5 text-[#A46321] shrink-0" />
                  List safe surplus food in under 30 seconds
                </li>
                <li className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-5 h-5 text-[#A46321] shrink-0" />
                  Verified NGOs claim pickups & confirm delivery
                </li>
                <li className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-5 h-5 text-[#A46321] shrink-0" />
                  Track every kilogram saved and meal served
                </li>
              </ul>
            </div>

            <div className="pt-8">
              <Link
                to="/auth?mode=register&role=ngo"
                onClick={playSoothingChime}
                className="group inline-flex items-center gap-2 text-sm font-bold text-[#8C5319] hover:text-[#3D2610] transition-colors"
              >
                Join as an NGO / Food Collector <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1.5" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 4. BUILT FOR & LIVE IMPACT */}
      <section id="impact" className="max-w-7xl mx-auto px-6 py-14">
        <h2 className="text-2xl md:text-3xl font-extrabold text-center text-[#1B4332] mb-8">
          Built For
        </h2>

        <div className="grid md:grid-cols-2 gap-6 mb-14">
          <Link
            to="/auth?mode=register&role=business"
            onClick={playSoothingChime}
            className="group bg-white hover:border-[#2E6F40] border border-slate-200 rounded-2xl p-6 flex items-center justify-between shadow-2xs hover:shadow-md hover:-translate-y-1 transition-all duration-300 ease-out"
          >
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-[#EEF3E7] text-[#2E6F40] flex items-center justify-center transition-transform duration-300 group-hover:scale-105">
                <Store className="w-7 h-7" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-[#1B4332]">Restaurants, Cafés & Kitchens</h3>
                <p className="text-sm text-slate-600">
                  Predict daily food usage easily and donate excess meals with zero hassle.
                </p>
              </div>
            </div>
            <ArrowRight className="w-5 h-5 text-[#2E6F40] group-hover:translate-x-1.5 transition-transform duration-300" />
          </Link>

          <Link
            to="/auth?mode=register&role=ngo"
            onClick={playSoothingChime}
            className="group bg-white hover:border-[#8C5319] border border-slate-200 rounded-2xl p-6 flex items-center justify-between shadow-2xs hover:shadow-md hover:-translate-y-1 transition-all duration-300 ease-out"
          >
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-[#F5EBE0] text-[#8C5319] flex items-center justify-center transition-transform duration-300 group-hover:scale-105">
                <Users className="w-7 h-7" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-[#1B4332]">NGOs & Food Rescue Groups</h3>
                <p className="text-sm text-slate-600">
                  Browse nearby surplus food listings, claim pickups, and feed communities.
                </p>
              </div>
            </div>
            <ArrowRight className="w-5 h-5 text-[#8C5319] group-hover:translate-x-1.5 transition-transform duration-300" />
          </Link>
        </div>

        {/* Live Platform Impact Strip (Animates on Scroll into View) */}
        <div
          ref={impactRef}
          id="about"
          className="bg-[#1B4332] text-white rounded-3xl p-8 md:p-10 grid grid-cols-2 md:grid-cols-4 gap-6 text-center shadow-sm"
        >
          <div className="transition-transform duration-300 hover:scale-105">
            <p className="text-3xl font-extrabold text-emerald-300">
              <AnimatedStat
                target={impact.total_food_rescued_kg}
                suffix=" kg"
                decimals={impact.total_food_rescued_kg % 1 !== 0 ? 1 : 0}
                trigger={hasScrolledToImpact}
              />
            </p>
            <p className="text-xs text-emerald-100/80 mt-1">Surplus Food Rescued</p>
          </div>
          <div className="transition-transform duration-300 hover:scale-105">
            <p className="text-3xl font-extrabold text-emerald-300">
              <AnimatedStat
                target={impact.estimated_meals_provided}
                trigger={hasScrolledToImpact}
              />
            </p>
            <p className="text-xs text-emerald-100/80 mt-1">Meals Distributed</p>
          </div>
          <div className="transition-transform duration-300 hover:scale-105">
            <p className="text-3xl font-extrabold text-emerald-300">
              <AnimatedStat
                target={impact.co2_emissions_prevented_kg}
                suffix=" kg"
                decimals={impact.co2_emissions_prevented_kg % 1 !== 0 ? 1 : 0}
                trigger={hasScrolledToImpact}
              />
            </p>
            <p className="text-xs text-emerald-100/80 mt-1">CO₂ Waste Prevented</p>
          </div>
          <div className="transition-transform duration-300 hover:scale-105">
            <p className="text-3xl font-extrabold text-emerald-300">
              <AnimatedStat
                target={impact.completed_pickups}
                trigger={hasScrolledToImpact}
              />
            </p>
            <p className="text-xs text-emerald-100/80 mt-1">Successful Pickups</p>
          </div>
        </div>
      </section>

      {/* POPUP EXPLAINER VIDEO MODAL */}
      {showVideoModal && (
        <div
          onClick={() => setShowVideoModal(false)}
          className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-4 sm:p-6"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-[#F8F9F4] border border-[#DCE6D0] rounded-3xl max-w-4xl w-full overflow-hidden shadow-2xl"
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between px-6 py-4 bg-white border-b border-slate-200/80">
              <div className="flex items-center gap-2.5">
                <span className="w-8 h-8 rounded-full bg-[#2E6F40] text-white flex items-center justify-center">
                  <Utensils className="w-4 h-4" />
                </span>
                <div>
                  <h3 className="font-extrabold text-sm sm:text-base text-[#1B4332]">
                    How Save a Plate Works
                  </h3>
                  <p className="text-xs text-slate-500">
                    From kitchen demand estimates to community meal rescue
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setShowVideoModal(false)}
                aria-label="Close video"
                className="w-9 h-9 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center justify-center transition cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Video Player */}
            <div className="bg-black aspect-video w-full">
              <video
                src="/explainer.mp4"
                controls
                autoPlay
                playsInline
                className="w-full h-full object-contain"
              />
            </div>

            {/* Modal Footer CTA */}
            <div className="px-6 py-3.5 bg-[#EEF3E7]/70 flex flex-wrap items-center justify-between gap-3 text-xs">
              <span className="font-semibold text-[#1B4332]">
                Ready to try it with your kitchen or NGO?
              </span>
              <Link
                to="/auth?mode=register"
                onClick={() => setShowVideoModal(false)}
                className="bg-[#2E6F40] hover:bg-[#235631] text-white font-bold px-4 py-2 rounded-xl transition"
              >
                Create Free Account
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}