import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  QrCode,
  Share2,
  Sparkles,
  Phone,
  MessageCircle,
  Clock,
} from 'lucide-react';
import Navbar from '../components/Navbar.jsx';
import { systemApi } from '../api/endpoints.js';
import { useAuth } from '../hooks/useAuth.jsx';

export default function HomePage() {
  const { user } = useAuth();
  const [apiConnected, setApiConnected] = useState(null);

  useEffect(() => {
    let active = true;
    systemApi
      .health()
      .then((res) => {
        if (active) setApiConnected(res?.status === 'ok');
      })
      .catch(() => {
        if (active) setApiConnected(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <Navbar />

      <main className="flex-1">
        {/* Hero */}
        <section className="mx-auto max-w-5xl px-4 pt-10 pb-14 md:pt-16 md:pb-20">
          <div className="grid gap-10 md:grid-cols-2 md:items-center">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-800">
                <Sparkles className="h-3.5 w-3.5" />
                Free for Self-Employed Professionals
              </span>
              <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl lg:text-5xl leading-tight">
                Your Digital Visiting Card &amp; WhatsApp Status Hub
              </h1>
              <p className="mt-4 text-base text-slate-600 leading-relaxed">
                Get your personal business link like{' '}
                <span className="font-semibold text-slate-800">bizparichay.com/your-name</span>.
                Showcase your services, share 3-day work updates with your branding on WhatsApp,
                and let customers reach you in one tap.
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                <Link
                  to={user ? '/dashboard' : '/register'}
                  className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-semibold text-white shadow-sm hover:bg-emerald-700"
                >
                  {user ? 'Open My Dashboard' : 'Create Your Free Card'}
                  <ArrowRight className="h-4 w-4" />
                </Link>
                {!user && (
                  <Link
                    to="/login"
                    className="inline-flex items-center rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    Sign In
                  </Link>
                )}
              </div>

              <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-slate-500">
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                  100% Free at launch
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                  No app download needed for customers
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                  Downloadable QR Code
                </span>
              </div>
            </div>

            {/* Sample Digital Card Preview */}
            <div className="mx-auto w-full max-w-sm rounded-3xl border border-slate-200 bg-white p-5 shadow-lg">
              <div className="flex items-center gap-3.5">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-600 text-lg font-bold text-white">
                  PT
                </div>
                <div>
                  <h2 className="text-base font-bold text-slate-900">Piyush Sharma</h2>
                  <p className="text-sm font-medium text-emerald-700">AC &amp; Appliance Technician</p>
                  <p className="text-xs text-slate-500">Indiranagar, Bengaluru</p>
                </div>
              </div>

              <p className="mt-3 text-xs text-slate-600 bg-slate-50 rounded-xl p-2.5">
                “Same-day AC servicing, gas refilling &amp; home appliance repair.”
              </p>

              <div className="mt-4 grid grid-cols-2 gap-2">
                <div className="flex items-center justify-center gap-1.5 rounded-xl bg-slate-900 py-2 text-xs font-semibold text-white">
                  <Phone className="h-3.5 w-3.5" />
                  Call Now
                </div>
                <div className="flex items-center justify-center gap-1.5 rounded-xl bg-emerald-600 py-2 text-xs font-semibold text-white">
                  <MessageCircle className="h-3.5 w-3.5" />
                  WhatsApp
                </div>
              </div>

              <div className="mt-4 border-t border-slate-100 pt-3">
                <div className="flex items-center justify-between text-xs font-semibold text-slate-700">
                  <span>Recent Work Status (72h)</span>
                  <span className="inline-flex items-center gap-1 text-emerald-700">
                    <Clock className="h-3 w-3" /> 2d left
                  </span>
                </div>
                <div className="mt-2 rounded-xl bg-gradient-to-br from-emerald-50 to-slate-100 p-3 border border-slate-200">
                  <p className="text-xs font-medium text-slate-800">
                    Summer AC Jet Service Offer – ₹499 only!
                  </p>
                  <div className="mt-2 flex items-center justify-between rounded-lg bg-slate-900 px-2.5 py-1.5 text-[10px] text-white">
                    <span>Piyush Sharma – Technician</span>
                    <span className="text-emerald-300">bizparichay.com/piyush-technician</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* How it works */}
        <section className="border-t border-slate-200 bg-white py-14">
          <div className="mx-auto max-w-5xl px-4">
            <h2 className="text-center text-2xl font-bold text-slate-900">
              Built for technicians, plumbers, tailors, electricians &amp; more
            </h2>
            <div className="mt-8 grid gap-6 md:grid-cols-3">
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-6">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
                  <QrCode className="h-5 w-5" />
                </div>
                <h3 className="mt-4 text-base font-bold text-slate-900">1. Claim your unique link</h3>
                <p className="mt-2 text-sm text-slate-600">
                  Pick your custom URL, add your services, working hours, and contact buttons in minutes.
                </p>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-6">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
                  <Clock className="h-5 w-5" />
                </div>
                <h3 className="mt-4 text-base font-bold text-slate-900">2. Post 72-hour statuses</h3>
                <p className="mt-2 text-sm text-slate-600">
                  Upload photos of completed jobs, seasonal offers, or shop notices. Old posts auto-expire after 3 days.
                </p>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-6">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
                  <Share2 className="h-5 w-5" />
                </div>
                <h3 className="mt-4 text-base font-bold text-slate-900">3. Share branded on WhatsApp</h3>
                <p className="mt-2 text-sm text-slate-600">
                  Every status gets a clean bottom strip with your name, trade, and profile URL so every share brings customers back to you.
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-slate-200 bg-white py-6">
        <div className="mx-auto flex max-w-5xl flex-col items-center justify-between gap-3 px-4 text-xs text-slate-500 sm:flex-row">
          <div className="flex items-center gap-3">
            <span>© {new Date().getFullYear()} BizParichay</span>
            {apiConnected === true && (
              <span className="inline-flex items-center gap-1 text-emerald-700">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                Service Online
              </span>
            )}
          </div>
          <div className="flex items-center gap-4">
            <Link to="/about" className="hover:text-slate-800">
              About
            </Link>
            <Link to="/terms" className="hover:text-slate-800">
              Terms
            </Link>
            <Link to="/privacy" className="hover:text-slate-800">
              Privacy
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
