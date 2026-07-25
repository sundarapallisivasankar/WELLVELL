import { Link } from 'react-router-dom';
import { FiArrowLeft } from 'react-icons/fi';
import FlowBackground from '@/components/ui/FlowBackground';
import Seo from '@/components/seo/Seo';

export default function NotFoundPage() {
  return (
    <div className="relative min-h-[80vh] flex flex-col items-center justify-center text-center section-pad overflow-hidden">
      <Seo title="Page Not Found" noindex path="" />
      <FlowBackground className="absolute inset-0 w-full h-full opacity-20" />
      <span className="relative z-10 font-mono text-6xl sm:text-7xl font-semibold gradient-text mb-4">404</span>
      <h1 className="relative z-10 font-display text-2xl font-semibold text-slate-50 mb-3">Page not found</h1>
      <p className="relative z-10 text-slate-400 max-w-sm mb-8">
        The page you're looking for doesn't exist, or the trace got cut somewhere.
      </p>
      <Link to="/" className="relative z-10 btn-primary">
        <FiArrowLeft size={15} /> Back to Home
      </Link>
    </div>
  );
}
