import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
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
    alt: 'Global maritime trade and container logistics terminal',
    tagline: 'Global Trade & Cross-Border Logistics',
    description: 'Streamline import-export declarations, international shipments, Incoterms, and customs clearance workflows in real time.',
  },
  {
    desktop: heroDesktop2,
    mobile: heroMobile2,
    alt: 'Modern automated SME warehouse and inventory fulfillment operations',
    tagline: 'Real-Time Inventory & Supply Chain Control',
    description: 'Automated low-stock threshold alerts, SKU catalogs, multi-movement stock auditing, and supplier order receiving.',
  },
  {
    desktop: heroDesktop3,
    mobile: heroMobile3,
    alt: 'Automated trade documentation and executive business analytics',
    tagline: 'Automated Customs & Trade Documentation',
    description: 'Instantly generate compliant Commercial Invoices, Packing Lists, Bills of Lading, Certificates of Origin, and Declarations.',
  },
];

const modules = [
  { title: 'Inventory Control', text: 'Products, stock levels, reorder thresholds, valuation, and movement history.', icon: Boxes },
  { title: 'Supplier Operations', text: 'Supplier profiles, purchase orders, receiving, payment terms, and delivery metrics.', icon: Building2 },
  { title: 'Customer Sales', text: 'Customer records, sales orders, invoices, payment status, and communication notes.', icon: Users },
  { title: 'Trade Desk', text: 'Import and export records with HS codes, Incoterms, carriers, and shipment status.', icon: Plane },
  { title: 'Trade Documents', text: 'Commercial invoices, packing lists, bills of lading, origin certificates, and declarations.', icon: FileCheck2 },
  { title: 'Analytics', text: 'Dashboard KPIs, country trade reports, inventory valuation, and customer sales exports.', icon: BarChart3 },
];

const workflow = [
  { title: 'Set up records', text: 'Create products, suppliers, customers, categories, and access roles.' },
  { title: 'Run daily operations', text: 'Issue purchase orders, sales orders, invoices, and stock adjustments.' },
  { title: 'Track shipments', text: 'Record imports and exports with customs fields and live status changes.' },
  { title: 'Generate evidence', text: 'Create trade PDFs and export reports for management and documentation.' },
];

const proof = [
  { value: '6', label: 'Core modules', icon: PackageCheck },
  { value: '5', label: 'Trade PDFs', icon: FileCheck2 },
  { value: '3', label: 'User roles', icon: ShieldCheck },
  { value: 'CSV', label: 'Report exports', icon: BarChart3 },
];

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
      <header className="fixed inset-x-0 top-0 z-40 border-b border-white/10 bg-ink-900/75 shadow-lg shadow-ink-950/10 backdrop-blur-xl">
        <div className="mx-auto flex min-h-[68px] max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
          <Link to="/" className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-white text-brand-700 shadow-sm">
              <FileCheck2 className="h-5 w-5" />
            </span>
            <span>
              <span className="block text-sm font-semibold text-white">BM for SME</span>
              <span className="block text-xs text-ink-200">Trade operations suite</span>
            </span>
          </Link>

          <nav className="hidden items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-2 py-1.5 text-sm font-semibold text-white shadow-inner shadow-white/5 ring-1 ring-black/10 backdrop-blur-md md:flex">
            <NavAnchor href="#modules">Modules</NavAnchor>
            <NavAnchor href="#workflow">Workflow</NavAnchor>
            <NavAnchor href="#security">Security</NavAnchor>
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
              className="hidden rounded-md bg-white px-3.5 py-2 text-sm font-semibold text-ink-900 shadow-sm transition duration-200 hover:-translate-y-0.5 hover:bg-ink-100 sm:inline-flex"
            >
              Open App
            </Link>
          </div>
        </div>
      </header>

      <main>
        <section
          className="relative overflow-hidden bg-ink-900"
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
        >
          {/* Background Carousel Slides */}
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
                </div>
              );
            })}
          </div>

          {/* Gradients and Overlays for Text Legibility */}
          <div className="absolute inset-0 bg-ink-900/35" />
          <div className="absolute inset-0 hidden bg-[linear-gradient(90deg,rgba(15,23,42,0.96)_0%,rgba(15,23,42,0.85)_42%,rgba(15,23,42,0.38)_75%,rgba(15,23,42,0.20)_100%)] md:block" />
          <div className="absolute inset-0 block bg-[linear-gradient(180deg,rgba(15,23,42,0.88)_0%,rgba(15,23,42,0.92)_65%,rgba(15,23,42,0.98)_100%)] md:hidden" />

          {/* Hero Content */}
          <div className="relative z-10 mx-auto flex min-h-[82vh] max-w-7xl flex-col justify-center px-4 pb-24 pt-28 sm:px-6 lg:px-8">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-2 rounded-full border border-cyan-200/40 bg-white/10 px-3.5 py-2 text-xs font-semibold uppercase text-cyan-100 shadow-sm backdrop-blur-md">
                <Globe2 className="h-3.5 w-3.5 text-cyan-300" />
                {heroSlides[currentSlide].tagline}
              </div>
              <h1 className="mt-6 max-w-xl text-5xl font-semibold leading-[1.04] text-white sm:text-6xl lg:text-7xl">
                BM for SME
              </h1>
              <p className="mt-5 max-w-xl text-base leading-7 text-ink-100 sm:text-lg sm:leading-8">
                {heroSlides[currentSlide].description}
              </p>

              <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-center">
                <Link
                  to="/login"
                  className="inline-flex h-12 items-center justify-center gap-2 rounded-md bg-brand-600 px-5 text-sm font-semibold text-white shadow-xl shadow-brand-950/30 transition duration-200 hover:-translate-y-0.5 hover:bg-brand-700"
                >
                  Sign in to system
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <a
                  href="#modules"
                  className="inline-flex h-12 items-center justify-center gap-2 rounded-md border border-white/30 bg-white/5 px-5 text-sm font-semibold text-white backdrop-blur-sm transition duration-200 hover:-translate-y-0.5 hover:bg-white/10"
                >
                  Explore modules
                  <ChevronRight className="h-4 w-4" />
                </a>
              </div>

              {/* Carousel Navigation & Indicators */}
              <div className="mt-10 flex items-center gap-4">
                <div className="flex items-center gap-2">
                  {heroSlides.map((_, idx) => (
                    <button
                      key={idx}
                      onClick={() => setCurrentSlide(idx)}
                      aria-label={`Go to slide ${idx + 1}`}
                      className={`h-2.5 rounded-full transition-all duration-300 ${
                        idx === currentSlide ? 'w-8 bg-cyan-400' : 'w-2.5 bg-white/40 hover:bg-white/70'
                      }`}
                    />
                  ))}
                </div>

                <div className="flex items-center gap-1.5 pl-2">
                  <button
                    onClick={prevSlide}
                    aria-label="Previous slide"
                    className="flex h-8 w-8 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white backdrop-blur-sm transition hover:bg-white/25"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <button
                    onClick={nextSlide}
                    aria-label="Next slide"
                    className="flex h-8 w-8 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white backdrop-blur-sm transition hover:bg-white/25"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>

                <span className="text-xs font-semibold tracking-wider text-cyan-200/80">
                  0{currentSlide + 1} / 0{heroSlides.length}
                </span>
              </div>
            </div>
          </div>

          {/* Proof Cards Floating Bar */}
          <div className="relative z-20 mx-auto -mt-10 max-w-7xl px-4 pb-8 sm:px-6 lg:px-8">
            <div className="grid overflow-hidden rounded-lg border border-ink-200 bg-white shadow-2xl shadow-ink-950/20 sm:grid-cols-2 lg:grid-cols-4">
              {proof.map((item) => (
                <ProofCard key={item.label} {...item} />
              ))}
            </div>
          </div>
        </section>

        <section id="modules" className="bg-ink-50 px-4 pb-16 pt-14 sm:px-6 sm:pt-16 lg:px-8">
          <div className="mx-auto max-w-7xl">
            <SectionHeading
              eyebrow="Core modules"
              title="Built for the real sequence of SME trade operations"
              text="Each module supports a practical operating area, from product catalog setup to shipment records and management reporting."
            />

            <div className="mt-10 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
              {modules.map((item) => {
                const Icon = item.icon;
                return (
                  <article
                    key={item.title}
                  className="group rounded-lg border border-ink-200 bg-white p-6 shadow-sm transition duration-200 hover:-translate-y-1 hover:border-brand-200 hover:shadow-xl hover:shadow-ink-200/60"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-brand-50 text-brand-700 ring-1 ring-brand-100">
                        <Icon className="h-5 w-5" />
                      </div>
                      <ChevronRight className="h-5 w-5 text-ink-300 transition group-hover:translate-x-1 group-hover:text-brand-600" />
                    </div>
                    <h3 className="mt-5 text-base font-semibold text-ink-900">{item.title}</h3>
                    <p className="mt-2 text-sm leading-6 text-ink-600">{item.text}</p>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        <section id="workflow" className="px-4 py-16 sm:px-6 lg:px-8">
          <div className="mx-auto grid max-w-7xl gap-10 lg:grid-cols-[0.88fr_1.12fr] lg:items-start">
            <div>
              <SectionHeading
                eyebrow="Operating flow"
                title="From catalog setup to shipment reports"
                text="The workflow keeps inventory, orders, trade records, documents, and reporting connected instead of scattered across spreadsheets."
              />
              <div className="mt-8 grid gap-3 sm:grid-cols-2">
                <MiniMetric label="Stock visibility" value="Real time" />
                <MiniMetric label="Document output" value="PDF" />
              </div>
            </div>

            <div className="rounded-lg border border-ink-200 bg-white p-2 shadow-xl shadow-ink-100">
              <ol className="divide-y divide-ink-100">
                {workflow.map((item, index) => (
                  <li key={item.title} className="grid gap-4 p-5 sm:grid-cols-[3rem_1fr]">
                    <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-ink-900 text-sm font-semibold text-white">
                      {index + 1}
                    </span>
                    <span>
                      <span className="block text-base font-semibold text-ink-900">{item.title}</span>
                      <span className="mt-1 block text-sm leading-6 text-ink-600">{item.text}</span>
                    </span>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </section>

        <section id="security" className="bg-ink-900 px-4 py-16 text-white sm:px-6 lg:px-8">
          <div className="mx-auto grid max-w-7xl gap-10 lg:grid-cols-[0.85fr_1.15fr]">
            <div>
              <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-white text-brand-700 shadow-sm">
                <ShieldCheck className="h-6 w-6" />
              </div>
              <p className="mt-6 text-sm font-semibold uppercase text-cyan-300">Production foundation</p>
              <h2 className="mt-3 max-w-lg text-3xl font-semibold leading-tight text-white sm:text-4xl">
                Secure access, structured data, and generated evidence.
              </h2>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <SecurityItem title="Role-based access" text="Administrator, Manager, and Staff permissions are enforced through JWT and RBAC." />
              <SecurityItem title="Relational data model" text="PostgreSQL and Prisma structure records across users, stock, invoices, and transactions." />
              <SecurityItem title="Document generation" text="Trade documents are generated as backend PDF artifacts and stored for download." />
              <SecurityItem title="Reporting exports" text="Operational reports can be exported for review, submissions, and management decisions." />
            </div>
          </div>
        </section>

        <section className="px-4 py-12 sm:px-6 lg:px-8">
          <div className="mx-auto grid max-w-7xl gap-6 rounded-lg border border-ink-200 bg-ink-50 p-6 shadow-sm md:grid-cols-[1fr_auto] md:items-center">
            <div>
              <p className="text-sm font-semibold uppercase text-brand-700">Ready to operate</p>
              <h2 className="mt-2 text-2xl font-semibold text-ink-900">Open the system and continue with your dashboard.</h2>
            </div>
            <Link
              to="/login"
              className="inline-flex h-11 items-center justify-center gap-2 rounded-md bg-ink-900 px-5 text-sm font-semibold text-white transition hover:bg-ink-700"
            >
              Sign in
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </section>
      </main>

      <footer className="border-t border-ink-200 px-4 py-8 sm:px-6 lg:px-8">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 text-sm text-ink-500 sm:flex-row sm:items-center sm:justify-between">
          <p>BM for SME - Business Management & Import-Export System</p>
          <div className="flex items-center gap-2">
            <Landmark className="h-4 w-4" />
            Browser-accessible operations workspace
          </div>
        </div>
      </footer>
    </div>
  );
}

function NavAnchor({ href, children }) {
  return (
    <a href={href} className="rounded-full px-4 py-2 transition hover:bg-white/10 hover:text-white">
      {children}
    </a>
  );
}

function SectionHeading({ eyebrow, title, text }) {
  return (
    <div className="max-w-3xl">
      <p className="text-sm font-semibold uppercase text-brand-700">{eyebrow}</p>
      <h2 className="mt-3 text-3xl font-semibold leading-tight text-ink-900 sm:text-4xl">{title}</h2>
      {text && <p className="mt-4 text-sm leading-6 text-ink-600">{text}</p>}
    </div>
  );
}

function ProofCard({ value, label, icon: Icon }) {
  return (
    <div className="border-b border-ink-200 p-5 last:border-b-0 sm:border-r sm:last:border-r-0 lg:border-b-0">
      <div className="flex items-center gap-4">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-brand-50 text-brand-700">
          <Icon className="h-5 w-5" />
        </div>
        <div>
          <p className="text-2xl font-semibold leading-none text-ink-900">{value}</p>
          <p className="mt-1 text-sm font-medium text-ink-500">{label}</p>
        </div>
      </div>
    </div>
  );
}

function MiniMetric({ label, value }) {
  return (
    <div className="rounded-lg border border-ink-200 bg-ink-50 p-4">
      <p className="text-sm text-ink-500">{label}</p>
      <p className="mt-1 text-lg font-semibold text-ink-900">{value}</p>
    </div>
  );
}

function SecurityItem({ title, text }) {
  return (
    <article className="rounded-lg border border-white/10 bg-white/5 p-5 shadow-sm">
      <div className="flex items-center gap-3">
        <CheckCircle2 className="h-5 w-5 text-cyan-300" />
        <h3 className="font-semibold">{title}</h3>
      </div>
      <p className="mt-3 text-sm leading-6 text-ink-300">{text}</p>
    </article>
  );
}
