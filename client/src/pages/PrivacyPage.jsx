import SectionHeading from '@/components/ui/SectionHeading';
import Seo from '@/components/seo/Seo';

export default function PrivacyPage() {
  return (
    <div className="pt-32 pb-24 section-pad">
      <Seo title="Privacy Policy" description="How Wellvell collects, uses, and protects the information you share with us." path="/privacy" />
      <SectionHeading eyebrow="Legal" title="Privacy Policy" align="left" />
      <div className="max-w-2xl mx-auto lg:mx-0 mt-10 flex flex-col gap-6 text-sm text-slate-400 leading-relaxed">
        <Section title="Information We Collect">
          When you submit a quote request or contact form, we collect the details you provide - name, email,
          phone number, and project information - solely to respond to your inquiry.
        </Section>
        <Section title="How We Use Your Information">
          We use the information you share to prepare quotes, respond to messages, and deliver the services
          you've requested. We do not sell your information to third parties.
        </Section>
        <Section title="Data Storage">
          Submitted data is stored securely in our database and retained only as long as needed to serve you
          or as required by law.
        </Section>
        <Section title="Recruitment Data">
          Job application information is used only to assess and communicate about employment opportunities at Wellvell. We do not sell or share applicant data outside the hiring process. If an applicant is marked rejected or not selected, their personal application data is scheduled for deletion after 48 hours. Useful details for hired candidates may be transferred to an internal employee record.
        </Section>
        <Section title="Cookies">
          We use minimal local storage to remember your theme preference and, if you use the client portal,
          your login session. We don't use third-party tracking cookies.
        </Section>
        <Section title="Contact">
          Questions about this policy can be sent to wellvell.tech@gmail.com.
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
