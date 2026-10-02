import SectionHeading from '@/components/ui/SectionHeading';
import Seo from '@/components/seo/Seo';

export default function TermsPage() {
  return (
    <div className="pt-32 pb-24 section-pad">
      <Seo title="Terms of Service" description="The terms and conditions that govern working with Wellvell." path="/terms" />
      <SectionHeading eyebrow="Legal" title="Terms of Service" align="left" />
      <div className="max-w-2xl mx-auto lg:mx-0 mt-10 flex flex-col gap-6 text-sm text-slate-400 leading-relaxed">
        <Section title="Services">
          Wellvell provides web development, product design, and systems and integration
          services as agreed on a per-project basis after a quote is accepted.
        </Section>
        <Section title="Project Scope & Payment">
          Project scope, pricing, and timelines are confirmed in writing before work begins. Changes to scope
          after that point may affect price and delivery date.
        </Section>
        <Section title="Intellectual Property">
          Ownership of final deliverables transfers to the client upon full payment, unless otherwise agreed
          in writing.
        </Section>
        <Section title="Support">
          A support window is included with each project as specified in the project agreement or pricing
          plan. Extended support is available separately.
        </Section>
        <Section title="Limitation of Liability">
          We aim for reliable, well-tested work, but are not liable for indirect or consequential damages
          arising from the use of delivered software.
        </Section>
        <Section title="Job Applications">
          Applicants confirm that the information they submit is accurate and permit Wellvell to use it only for recruitment. Submitting an application does not guarantee an interview or employment. Duplicate, misleading, abusive, or automated submissions may be rejected.
        </Section>
      </div>
    </div>
  );
}

function Section({ title, children }) {
  return (
    <div>
      <h3 className="font-display text-base font-semibold text-slate-100 mb-2">{title}</h3>
      <p>{children}</p>
    </div>
  );
}
