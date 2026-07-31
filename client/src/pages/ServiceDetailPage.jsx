import { useParams, Link } from 'react-router-dom';
import { FiArrowLeft, FiArrowUpRight, FiCheck } from 'react-icons/fi';
import Seo from '@/components/seo/Seo';
import GlassCard from '@/components/ui/GlassCard';
import { useFetchData } from '@/hooks/useFetchData';
import { useJsonLd } from '@/hooks/useJsonLd';
import { getServices } from '@/services/contentService';
import { getIcon } from '@/utils/iconMap';
import { fallbackServices } from '@/data/fallbackData';

const SITE_URL = 'https://wellvell.vercel.app';

export default function ServiceDetailPage() {
  const { slug } = useParams();
  const { data: services, loading } = useFetchData(getServices, fallbackServices);
  const service = services.find((s) => s.slug === slug);
  const Icon = service ? getIcon(service.icon) : null;

  useJsonLd(
    service
      ? {
          '@context': 'https://schema.org',
          '@type': 'Service',
          name: service.title,
          description: service.longDescription || service.shortDescription,
          provider: { '@type': 'Organization', name: 'Wellvell', url: SITE_URL },
          areaServed: 'Worldwide',
          url: `${SITE_URL}/services/${service.slug}`,
          ...(service.category ? { serviceType: service.category } : {}),
        }
      : null,
    'service-detail'
  );

  if (!loading && !service) {
    return (
      <div className="pt-40 pb-24 section-pad text-center">
        <Seo title="Service Not Found" noindex path={`/services/${slug}`} />
        <p className="text-slate-400">We couldn't find that service.</p>
        <Link to="/services" className="btn-secondary inline-flex mt-6">
          <FiArrowLeft size={15} /> Back to Services
        </Link>
      </div>
    );
  }

  if (!service) return null;

  return (
    <div className="pt-32 pb-24 section-pad">
      <Seo
        title={service.title}
        description={service.longDescription || service.shortDescription}
        path={`/services/${service.slug}`}
      />

      <div className="max-w-3xl mx-auto">
        <Link to="/services" className="inline-flex items-center gap-1.5 text-sm text-slate-400 hover:text-trace-300 transition-colors mb-8">
          <FiArrowLeft size={15} /> Back to Services
        </Link>

        <span className="eyebrow">// {service.category}</span>

        <div className="flex items-center gap-4 mt-3">
          {Icon && (
            <div className="h-12 w-12 flex-shrink-0 rounded-xl bg-signal-500/15 border border-white/10 flex items-center justify-center text-trace-300">
              <Icon size={21} />
            </div>
          )}
          <h1 className="text-3xl sm:text-4xl font-semibold text-slate-50">{service.title}</h1>
        </div>

        <p className="mt-5 text-base sm:text-lg text-slate-400 leading-relaxed">
          {service.longDescription || service.shortDescription}
        </p>

        {service.features?.length > 0 && (
          <GlassCard interactive={false} className="mt-8">
            <h2 className="font-display text-sm font-semibold text-slate-200 mb-4">What's included</h2>
            <ul className="grid sm:grid-cols-2 gap-x-6 gap-y-3">
              {service.features.map((f) => (
                <li key={f} className="flex items-center gap-2.5 text-sm text-slate-300">
                  <FiCheck size={14} className="text-trace-300 flex-shrink-0" />
                  {f}
                </li>
              ))}
            </ul>
          </GlassCard>
        )}

        <div className="mt-10 pt-8 border-t border-white/[0.08]">
          <p className="text-sm text-slate-400 mb-4">Interested in {service.title.toLowerCase()}?</p>
          <Link to="/quote" className="btn-primary">
            Get a Free Quote <FiArrowUpRight size={15} />
          </Link>
        </div>
      </div>
    </div>
  );
}
