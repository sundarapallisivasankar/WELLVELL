import { useRef } from 'react';
import { motion, useInView } from 'framer-motion';

// Muted autoplay is the only autoplay browsers allow without a user gesture,
// so the clip plays itself the moment it scrolls into view (like most
// production marketing sites) and pauses again once it scrolls out - no
// wasted decoding/battery for a section the visitor has already passed.
export default function ScrollVideo({ sources, poster, className = '' }) {
  const ref = useRef(null);
  const inView = useInView(ref, { amount: 0.4, once: false });

  if (inView) {
    ref.current?.play?.().catch(() => {});
  } else {
    ref.current?.pause?.();
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
      className={`relative aspect-video rounded-2xl overflow-hidden border border-white/10 bg-void-900 ${className}`}
    >
      <video
        ref={ref}
        className="w-full h-full object-cover"
        poster={poster}
        muted
        loop
        playsInline
        preload="metadata"
      >
        {sources.map((src) => (
          <source key={src.src} src={src.src} type={src.type} />
        ))}
      </video>
    </motion.div>
  );
}
