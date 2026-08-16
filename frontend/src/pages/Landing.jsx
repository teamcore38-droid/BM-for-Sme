import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Anchor,
  ArrowRight,
  BarChart3,
  Boxes,
  Building2,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  FileCheck2,
  Globe2,
  Landmark,
  PackageCheck,
  Plane,
  ShieldCheck,
  Sparkles,
  Users,
} from 'lucide-react';

import heroDesktop1 from '../assets/hero-desktop-1.webp';
import heroDesktop2 from '../assets/hero-desktop-2.webp';
import heroDesktop3 from '../assets/hero-desktop-3.webp';
import heroMobile1 from '../assets/hero-mobile-1.webp';
import heroMobile2 from '../assets/hero-mobile-2.webp';
import heroMobile3 from '../assets/hero-mobile-3.webp';

const heroSlides = [
  {
    desktop: heroDesktop1,
    mobile: heroMobile1,
    alt: 'Colombo Port Container Terminal and Maritime Logistics',
    tagline: 'Colombo Port & Cross-Border Logistics',
    description: 'Streamline Ceylon commodity exports, container tracking, Incoterms, and Sri Lanka Customs CUSDEC clearance in real time.',
  },
  {
    desktop: heroDesktop2,
    mobile: heroMobile2,
    alt: 'Modern automated Ceylon commodity warehouse and processing facility',
    tagline: 'Estate Harvest & Commodity Supply Chain Control',
    description: 'Real-time inventory for Ceylon Tea, Pure Alba Cinnamon, Spices, Virgin Coconut Oil, and Sapphires with automated threshold alerts.',
  },
  {
    desktop: heroDesktop3,
    mobile: heroMobile3,
    alt: 'Automated Sri Lankan trade documentation and ASYCUDA CUSDEC compliance',
    tagline: 'Automated ASYCUDA & Trade Documentation',
    description: 'Instantly generate compliant Commercial Invoices, Packing Lists, Bills of Lading, Certificates of Origin, and Sri Lanka Customs CUSDEC Declarations.',
  },
];

const modules = [
  { title: 'Commodity Inventory Control', text: 'Ceylon tea grades, pure cinnamon quills, organic spices, coconut coir, gems, and processing equipment with threshold monitoring.', icon: Boxes },
  { title: 'Estate & Supplier Operations', text: 'Nuwara Eliya estates, Matale spice growers, coconut mills, purchase orders, receiving stock sync, and delivery metrics.', icon: Building2 },
  { title: 'Global Customer Invoicing', text: 'Overseas commodity buyers in UK, USA, UAE, and Japan with credit limits, sales order fulfillment, and payment tracking.', icon: Users },
  { title: 'Cross-Border Trade Desk', text: 'Import and export consignments via Colombo Port (LKCMB), Hambantota (LKHRI), and BIA Air Cargo with HS codes and Incoterms.', icon: Anchor },
  { title: 'CUSDEC & Trade Documents', text: 'Automated PDF generation for Sri Lanka Customs CUSDEC (Form A), Commercial Invoices, Packing Lists, Bills of Lading, and Origin Certificates.', icon: FileCheck2 },
  { title: 'Trade Analytics & CSV Reports', text: 'Bilateral trade volume by country, commodity stock valuation, buyer sales, and export-ready CSV reports for statutory tax audits.', icon: BarChart3 },
];

const commodities = [
  { name: 'Ceylon Black & White Tea', hs: 'HS 0902.40 / 0902.10', desc: 'Single-origin high grown FBOPF & hand-plucked silver tips.' },
  { name: 'Pure Ceylon Alba Cinnamon & Spices', hs: 'HS 0906.11 / 0908.31', desc: 'Pencil-thin Alba quills, green cardamom, and high-piperine black pepper.' },
  { name: 'Organic Virgin Coconut Oil & Coir', hs: 'HS 1513.11 / 5305.00', desc: 'Cold-pressed extra virgin coconut oil and washed horticultural coco peat.' },
  { name: 'Certified Ceylon Blue Sapphires', hs: 'HS 7103.91', desc: 'Unheated royal blue natural gemstones certified by National Gem Authority.' },
  { name: 'Ethical Sri Lankan Apparel', hs: 'HS 6105.10', desc: 'GOTS certified organic cotton garments and export textile batches.' },
  { name: 'Ribbed Smoked Sheet Natural Rubber', hs: 'HS 4001.21', desc: 'Premium RSS-1 cured crepe rubber from Kegalle plantations.' },
];

const workflow = [
  { title: '1. Catalog Commodities & Partners', text: 'Define tea grades, spice bundles, estates, global buyers, and user permissions.' },
  { title: '2. Manage Orders & Processing', text: 'Issue estate purchase orders, fulfill export sales orders, and auto-sync warehouse stock.' },
  { title: '3. File Consignments & Clearances', text: 'Record consignments with Colombo Port terminals (LKCMB), HS tariff codes, and Incoterms.' },
  { title: '4. 1-Click CUSDEC Trade PDFs', text: 'Compile certified Sri Lanka Customs CUSDEC declarations, bills of lading, and origin certificates.' },
];

const proof = [
  { value: '6', label: 'Core Trade Modules', icon: PackageCheck },
  { value: '5', label: 'Certified Trade PDFs', icon: FileCheck2 },
  { value: 'LKR / USD', label: 'Dual Currency Engine', icon: Globe2 },
  { value: 'LKCMB', label: 'Colombo Port Presets', icon: Anchor },
];

function NavAnchor({ href, children }) {
  return (
    <a
      href={href}
      className="rounded-full px-3 py-1.5 text-xs font-semibold text-white/80 transition duration-200 hover:bg-white/20 hover:text-white"
    >
      {children}
    </a>
  );
}

export default function Landing() {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    if (isPaused) return;
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % heroSlides.length);
    }, 5500);
    return () => clearInterval(timer);
  }, [isPaused]);

  const nextSlide = () => setCurrentSlide((prev) => (prev + 1) % heroSlides.length);
  const prevSlide = () => setCurrentSlide((prev) => (prev - 1 + heroSlides.length) % heroSlides.length);

  return (
    <div className="min-h-screen bg-white text-ink-900">
      <header className="fixed inset-x-0 top-0 z-40 border-b border-white/10 bg-ink-900/80 shadow-lg shadow-ink-950/10 backdrop-blur-xl">
        <div className="mx-auto flex min-h-[68px] max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
          <Link to="/" className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-600 text-white shadow-sm font-bold">
              <Anchor className="h-5 w-5" />
            </span>
            <span>
              <span className="block text-sm font-semibold text-white">BM for SME</span>
              <span className="block text-xs text-emerald-400">Sri Lanka Trade Suite</span>
            </span>
          </Link>

          <nav className="hidden items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-2 py-1.5 text-sm font-semibold text-white shadow-inner shadow-white/5 ring-1 ring-black/10 backdrop-blur-md md:flex">
            <NavAnchor href="#commodities">Commodities</NavAnchor>
            <NavAnchor href="#modules">Trade Modules</NavAnchor>
            <NavAnchor href="#workflow">Customs Workflow</NavAnchor>
            <NavAnchor href="#compliance">EDB Compliance</NavAnchor>
          </nav>

          <div className="flex items-center gap-2">
            <Link
              to="/login"
              className="rounded-md border border-white/25 px-3.5 py-2 text-sm font-semibold text-white transition duration-200 hover:-translate-y-0.5 hover:bg-white/10"
            >
              Sign in
            </Link>
            <Link
              to="/dashboard"
              className="hidden rounded-md bg-emerald-600 px-3.5 py-2 text-sm font-semibold text-white shadow-sm transition duration-200 hover:-translate-y-0.5 hover:bg-emerald-500 sm:inline-flex"
            >
              Open Dashboard
            </Link>
          </div>
        </div>
      </header>

      <main>
        {/* Hero Section */}
        <section
          className="relative overflow-hidden bg-ink-900"
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
        >
          <div className="absolute inset-0">
            {heroSlides.map((slide, index) => {
              const isActive = index === currentSlide;
              return (
                <div
                  key={index}
                  className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${
                    isActive ? 'opacity-90 z-0' : 'opacity-0 pointer-events-none'
                  }`}
                >
                  <picture>
                    <source media="(min-width: 768px)" srcSet={slide.desktop} type="image/webp" />
                    <img
                      src={slide.mobile}
                      alt={slide.alt}
                      className="h-full w-full object-cover object-center"
                    />
                  </picture>
                  <div className="absolute inset-0 bg-gradient-to-r from-ink-950/90 via-ink-950/70 to-emerald-950/40" />
                </div>
              );
            })}
          </div>

          <div className="relative z-10 mx-auto max-w-7xl px-4 pb-20 pt-36 sm:px-6 sm:pb-28 sm:pt-44 lg:px-8">
            <div className="max-w-3xl">
              <span className="inline-flex items-center gap-2 rounded-full border border-emerald-400/30 bg-emerald-900/40 px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-emerald-300 backdrop-blur-md">
                <Sparkles className="h-3.5 w-3.5" /> Sri Lanka SME Trade & Export Operations
              </span>

              <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-white sm:text-5xl sm:leading-tight">
                Designed for Sri Lankan SMEs, Ceylon Commodities & Global Trade
              </h1>

              <p className="mt-4 text-base leading-relaxed text-slate-200 sm:text-lg">
                Unify Ceylon tea, cinnamon, spice, and coconut inventories with automated Sri Lanka Customs ASYCUDA CUSDEC declarations, Colombo Port (LKCMB) container logistics, and Department of Commerce origin certificates.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Link
                  to="/login"
                  className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-5 py-3 text-sm font-semibold text-white shadow-lg transition duration-200 hover:-translate-y-0.5 hover:bg-emerald-500"
                >
                  Launch Trade Desk <ArrowRight className="h-4 w-4" />
                </Link>
                <a
                  href="#commodities"
                  className="inline-flex items-center gap-2 rounded-lg border border-white/25 bg-white/10 px-5 py-3 text-sm font-semibold text-white backdrop-blur-md transition duration-200 hover:-translate-y-0.5 hover:bg-white/20"
                >
                  Explore Commodities
                </a>
              </div>

              {/* Carousel Controls */}
              <div className="mt-10 flex items-center gap-4">
                <button
                  type="button"
                  onClick={prevSlide}
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white backdrop-blur-md transition hover:bg-white/20"
                  aria-label="Previous slide"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <div className="flex items-center gap-2">
                  {heroSlides.map((_, i) => (
                    <button
                      key={i}
                      onClick={() => setCurrentSlide(i)}
                      className={`h-2 rounded-full transition-all duration-300 ${
                        i === currentSlide ? 'w-8 bg-emerald-400' : 'w-2 bg-white/30'
                      }`}
                      aria-label={`Go to slide ${i + 1}`}
                    />
                  ))}
                </div>
                <button
                  type="button"
                  onClick={nextSlide}
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white backdrop-blur-md transition hover:bg-white/20"
                  aria-label="Next slide"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
                <span className="text-xs text-slate-300 ml-2">
                  {heroSlides[currentSlide].tagline}
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* Proof Bar */}
        <section className="border-b border-ink-200 bg-ink-50 py-8">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-2 gap-6 sm:grid-cols-4">
              {proof.map((p, i) => {
                const Icon = p.icon;
                return (
                  <div key={i} className="flex items-center gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-emerald-100 text-emerald-700">
                      <Icon className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="text-lg font-bold text-ink-900">{p.value}</p>
                      <p className="text-xs font-medium text-ink-500">{p.label}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Sri Lankan Commodities Section */}
        <section id="commodities" className="py-16 sm:py-24">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-2xl mx-auto">
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-700">Flagship Export Sectors</span>
              <h2 className="mt-2 text-3xl font-bold tracking-tight text-ink-900">Sri Lankan Commodity Catalog & Classifications</h2>
              <p className="mt-3 text-sm text-ink-600">
                Pre-configured with official Sri Lanka Customs 8-digit HS codes, standard export packaging units, and estate grading standards.
              </p>
            </div>

            <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {commodities.map((c, i) => (
                <div key={i} className="rounded-xl border border-ink-200 bg-white p-6 shadow-sm hover:border-emerald-500/50 hover:shadow-md transition">
                  <div className="flex items-center justify-between">
                    <span className="rounded bg-emerald-50 px-2 py-1 font-mono text-xs font-semibold text-emerald-800 ring-1 ring-emerald-200">
                      {c.hs}
                    </span>
                    <span className="text-[11px] text-ink-400 font-medium">Produce of Sri Lanka</span>
                  </div>
                  <h3 className="mt-4 text-base font-bold text-ink-900">{c.name}</h3>
                  <p className="mt-2 text-xs leading-relaxed text-ink-600">{c.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Modules Section */}
        <section id="modules" className="bg-ink-50 py-16 sm:py-24 border-y border-ink-200">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-2xl mx-auto">
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-700">Full-Stack Architecture</span>
              <h2 className="mt-2 text-3xl font-bold tracking-tight text-ink-900">Integrated Modules for Trade Operations</h2>
              <p className="mt-3 text-sm text-ink-600">
                A single unified platform eliminating fragmented spreadsheets, customs delays, and manual documentation errors.
              </p>
            </div>

            <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {modules.map((m, i) => {
                const Icon = m.icon;
                return (
                  <div key={i} className="rounded-xl border border-ink-200 bg-white p-6 shadow-sm">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-slate-900 text-emerald-400">
                      <Icon className="h-5 w-5" />
                    </div>
                    <h3 className="mt-4 text-base font-bold text-ink-900">{m.title}</h3>
                    <p className="mt-2 text-xs leading-relaxed text-ink-600">{m.text}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Workflow Section */}
        <section id="workflow" className="py-16 sm:py-24">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-2xl mx-auto">
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-700">End-to-End Execution</span>
              <h2 className="mt-2 text-3xl font-bold tracking-tight text-ink-900">How Sri Lankan SMEs Execute Trade Operations</h2>
            </div>

            <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {workflow.map((w, i) => (
                <div key={i} className="relative rounded-xl border border-ink-200 bg-white p-5 shadow-sm">
                  <h3 className="text-sm font-bold text-ink-900">{w.title}</h3>
                  <p className="mt-2 text-xs leading-relaxed text-ink-600">{w.text}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Compliance Banner */}
        <section id="compliance" className="bg-slate-950 py-16 text-white border-t border-slate-800">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col md:flex-row items-center justify-between gap-8">
              <div className="max-w-2xl">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-emerald-400">
                  <ShieldCheck className="h-4 w-4" /> Regulatory & Customs Ready
                </span>
                <h2 className="mt-2 text-2xl font-bold text-white sm:text-3xl">
                  Built to meet Sri Lanka Customs, EDB & Chamber of Commerce Standards
                </h2>
                <p className="mt-3 text-xs sm:text-sm text-slate-300 leading-relaxed">
                  Generates ready-to-print Commercial Invoices, Packing Lists, Bills of Lading, Origin Certificates, and CUSDEC Form A declarations with full statutory levy breakdowns (CID, PAL, CESS, VAT, SSCL).
                </p>
              </div>
              <div className="shrink-0">
                <Link
                  to="/login"
                  className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-6 py-3.5 text-sm font-bold text-white shadow-xl transition duration-200 hover:bg-emerald-500"
                >
                  Access System <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-ink-200 bg-white py-8 text-center text-xs text-ink-500">
        <div className="mx-auto max-w-7xl px-4">
          <p>© 2026 BM for SME – Sri Lanka Business Management & Import-Export System. Faculty of Computing, BIET Campus.</p>
        </div>
      </footer>
    </div>
  );
}
