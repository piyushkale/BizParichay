import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar.jsx';

const CONTENT = {
  about: {
    title: 'About BizParichay',
    paragraphs: [
      'BizParichay helps self-employed workers—technicians, plumbers, electricians, tailors, carpenters, and local specialists—create a clean digital visiting card in minutes.',
      'Share your services, contact buttons, QR code, and 72-hour work updates with customers directly on WhatsApp.',
    ],
  },
  terms: {
    title: 'Terms of Service',
    paragraphs: [
      'BizParichay provides free digital visiting cards and temporary status hosting for self-employed professionals.',
      'Users are responsible for the accuracy and legality of the business details, images, and offers published on their public profile. Accounts violating guidelines may be suspended or removed.',
    ],
  },
  privacy: {
    title: 'Privacy Policy',
    paragraphs: [
      'Information you enter on your public visiting card (name, trade, tagline, services, city/area, working hours, and chosen public contact details) is visible to visitors via your unique link.',
      'Your account login email and password hash remain private unless you choose to display a public contact email on your card.',
    ],
  },
};

export default function StaticInfoPage({ page }) {
  const info = CONTENT[page] || CONTENT.about;

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <div className="mx-auto max-w-2xl px-4 py-12">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm">
          <h1 className="text-2xl font-bold text-slate-900">{info.title}</h1>
          <div className="mt-4 space-y-4 text-sm text-slate-600 leading-relaxed">
            {info.paragraphs.map((p, idx) => (
              <p key={idx}>{p}</p>
            ))}
          </div>
          <div className="mt-8 pt-4 border-t border-slate-100">
            <Link to="/" className="text-sm font-semibold text-emerald-700 hover:underline">
              ← Back to BizParichay
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
