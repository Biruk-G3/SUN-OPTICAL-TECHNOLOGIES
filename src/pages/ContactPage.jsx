import { Helmet } from 'react-helmet-async'
import { Link } from 'react-router-dom'
import { useLanguage } from '../hooks/useLanguage'

const CONTACT_INFO = [
  {
    icon: (
      <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
        <path d="M6.62 10.79c1.44 2.83 3.76 5.14 6.59 6.59l2.2-2.2c.27-.27.67-.36 1.02-.24 1.12.37 2.33.57 3.57.57.55 0 1 .45 1 1V20c0 .55-.45 1-1 1-9.39 0-17-7.61-17-17 0-.55.45-1 1-1h3.5c.55 0 1 .45 1 1 0 1.25.2 2.45.57 3.57.11.35.03.74-.25 1.02l-2.2 2.2z"/>
      </svg>
    ),
    label: 'Phone',
    value: '+251 911 22 00 04',
    href: 'tel:+251911220004',
    color: 'bg-blue-50 text-blue-600',
  },
  {
    icon: (
      <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
        <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
      </svg>
    ),
    label: 'WhatsApp',
    value: 'Chat with us on WhatsApp',
    href: 'https://wa.me/251911220004',
    color: 'bg-green-50 text-green-600',
    external: true,
  },
  {
    icon: (
      <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
        <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/>
      </svg>
    ),
    label: 'Address',
    value: 'Legahar, Addis Ababa, Ethiopia',
    href: 'https://maps.google.com/?q=Legahar,Addis+Ababa,Ethiopia',
    color: 'bg-red-50 text-red-500',
    external: true,
  },
  {
    icon: (
      <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
        <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 14.5v-9l6 4.5-6 4.5z"/>
      </svg>
    ),
    label: 'Website',
    value: 'www.sunopticaltechnologies.com',
    href: 'https://www.sunopticaltechnologies.com',
    color: 'bg-primary/10 text-primary',
    external: true,
  },
]

const FAQ = [
  {
    q: 'Do I need an appointment for an eye exam?',
    a: 'Walk-ins are welcome, but booking online guarantees your preferred time slot and minimizes waiting.',
  },
  {
    q: 'How long does a comprehensive eye exam take?',
    a: 'A standard comprehensive eye exam takes about 30–45 minutes. Specialized assessments may take longer.',
  },
  {
    q: 'Do you accept insurance?',
    a: 'Yes, we work with most major Ethiopian health insurance providers. Contact your nearest branch for details.',
  },
  {
    q: 'Can I get same-day glasses?',
    a: 'For many standard prescriptions, yes! Ask your branch about same-day service availability.',
  },
  {
    q: 'Is the AI frame recommender free?',
    a: 'Completely free! Upload your photo, get personalized recommendations, and visit us to try them in person.',
  },
]

function FaqItem({ q, a }) {
  return (
    <details className="group border border-gray-100 rounded-2xl overflow-hidden">
      <summary className="flex items-center justify-between px-6 py-4 cursor-pointer list-none hover:bg-sot-gray transition-colors">
        <span className="font-semibold text-sot-dark text-[15px] pr-4">{q}</span>
        <svg className="w-5 h-5 text-primary shrink-0 transition-transform group-open:rotate-180" viewBox="0 0 20 20" fill="currentColor">
          <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd"/>
        </svg>
      </summary>
      <div className="px-6 pb-5 text-gray-500 text-sm leading-relaxed border-t border-gray-100 pt-4">
        {a}
      </div>
    </details>
  )
}

export default function ContactPage() {
  const { t } = useLanguage()

  return (
    <>
      <Helmet>
        <title>Contact Us — Sun Optical Technologies</title>
        <meta name="description" content="Get in touch with Sun Optical Technologies. Visit our Legahar HQ in Addis Ababa, call us, or WhatsApp us. 14 branches across Addis Ababa." />
        <link rel="canonical" href="https://www.sunopticaltechnologies.com/contact" />
        <meta property="og:title" content="Contact SOT — Sun Optical Technologies" />
        <meta property="og:url" content="https://www.sunopticaltechnologies.com/contact" />

        {/* LocalBusiness structured data */}
        <script type="application/ld+json">{JSON.stringify({
          "@context": "https://schema.org",
          "@type": "LocalBusiness",
          "name": "Sun Optical Technologies",
          "image": "https://www.sunopticaltechnologies.com/og-image.jpg",
          "url": "https://www.sunopticaltechnologies.com",
          "telephone": "+251911220004",
          "address": {
            "@type": "PostalAddress",
            "streetAddress": "Legahar",
            "addressLocality": "Addis Ababa",
            "addressCountry": "ET"
          },
          "openingHours": ["Mo-Sa 08:00-18:00"],
          "sameAs": ["https://wa.me/251911220004"]
        })}</script>
      </Helmet>

      {/* ── Hero ──────────────────────────────────────────────────────────── */}
      <section className="bg-sot-gray border-b border-gray-200">
        <div className="container-sot py-12 md:py-16 text-center">
          <div className="inline-flex items-center gap-2 bg-primary/10 text-primary rounded-full px-4 py-2 text-sm font-semibold mb-4">
            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
              <path d="M20 4H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4l-8 5-8-5V6l8 5 8-5v2z"/>
            </svg>
            Get In Touch
          </div>
          <h1 className="text-4xl md:text-5xl font-bold text-sot-dark mb-3">{t('contact.hero.title')}</h1>
          <p className="text-gray-500 text-lg max-w-md mx-auto">{t('contact.hero.subtitle')}</p>
        </div>
      </section>

      {/* ── Contact Info + Map ─────────────────────────────────────────────── */}
      <section className="bg-white section-padding">
        <div className="container-sot">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-start max-w-5xl mx-auto">

            {/* Left — contact cards */}
            <div>
              <h2 className="text-2xl font-bold text-sot-dark mb-6">Reach Us Directly</h2>
              <div className="space-y-3 mb-10">
                {CONTACT_INFO.map(item => (
                  <a
                    key={item.label}
                    href={item.href}
                    target={item.external ? '_blank' : undefined}
                    rel={item.external ? 'noopener noreferrer' : undefined}
                    className="flex items-center gap-4 p-4 rounded-2xl border border-gray-100 hover:border-primary/30 hover:shadow-sm transition-all group"
                  >
                    <div className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${item.color}`}>
                      {item.icon}
                    </div>
                    <div>
                      <div className="text-xs font-semibold text-gray-400 uppercase tracking-wider">{item.label}</div>
                      <div className="font-semibold text-sot-dark group-hover:text-primary transition-colors text-sm mt-0.5">
                        {item.value}
                      </div>
                    </div>
                    <svg className="w-4 h-4 text-gray-300 group-hover:text-primary ml-auto transition-colors" viewBox="0 0 20 20" fill="currentColor">
                      <path fillRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clipRule="evenodd"/>
                    </svg>
                  </a>
                ))}
              </div>

              {/* Opening hours */}
              <div className="bg-sot-gray rounded-2xl p-6">
                <h3 className="font-bold text-sot-dark mb-4 flex items-center gap-2">
                  <svg className="w-5 h-5 text-primary" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10 10-4.5 10-10S17.5 2 12 2zm.5 5v5.25l4.5 2.67-.75 1.23L11 13V7h1.5z"/>
                  </svg>
                  Opening Hours
                </h3>
                <div className="space-y-2 text-sm">
                  {[
                    { day: 'Monday – Friday', hours: '8:00 AM – 6:00 PM' },
                    { day: 'Saturday', hours: '8:00 AM – 5:00 PM' },
                    { day: 'Sunday', hours: 'Closed' },
                  ].map(row => (
                    <div key={row.day} className="flex justify-between items-center">
                      <span className="text-gray-500">{row.day}</span>
                      <span className={`font-semibold ${row.hours === 'Closed' ? 'text-red-500' : 'text-sot-dark'}`}>{row.hours}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Right — Google Map */}
            <div>
              <h2 className="text-2xl font-bold text-sot-dark mb-6">{t('contact.map_title')}</h2>
              <div className="rounded-2xl overflow-hidden border border-gray-100 shadow-sm aspect-[4/3]">
                <iframe
                  title="Sun Optical Technologies HQ — Legahar, Addis Ababa"
                  src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3940.5424!2d38.7468!3d9.0192!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x164b85cef5ab402d%3A0x8467b6b037a24d49!2sLegahar%2C%20Addis%20Ababa!5e0!3m2!1sen!2set!4v1700000000000"
                  width="100%"
                  height="100%"
                  style={{ border: 0 }}
                  allowFullScreen
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                />
              </div>
              <a
                href="https://maps.google.com/?q=Legahar,Addis+Ababa,Ethiopia"
                target="_blank"
                rel="noopener noreferrer"
                className="mt-3 inline-flex items-center gap-2 text-primary text-sm font-semibold hover:underline"
              >
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/>
                </svg>
                Open in Google Maps
              </a>
            </div>

          </div>
        </div>
      </section>

      {/* ── FAQ ───────────────────────────────────────────────────────────── */}
      <section className="bg-sot-gray section-padding">
        <div className="container-sot">
          <div className="max-w-2xl mx-auto">
            <div className="text-center mb-10">
              <h2 className="text-3xl font-bold text-sot-dark mb-2">Frequently Asked Questions</h2>
              <p className="text-gray-500">Quick answers to common questions.</p>
            </div>
            <div className="space-y-3">
              {FAQ.map(item => <FaqItem key={item.q} {...item} />)}
            </div>
          </div>
        </div>
      </section>

      {/* ── CTA ───────────────────────────────────────────────────────────── */}
      <section className="bg-primary">
        <div className="container-sot py-14 text-center">
          <h2 className="text-3xl font-bold text-white mb-3">Ready to Visit Us?</h2>
          <p className="text-white/80 text-lg mb-8 max-w-md mx-auto">
            Book your appointment online or walk into any of our 14 branches today.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/booking" className="bg-white text-primary font-bold px-8 py-4 rounded-lg hover:bg-primary-50 transition-colors shadow-lg">
              Book Appointment
            </Link>
            <Link to="/branches" className="border-2 border-white/50 text-white font-semibold px-8 py-4 rounded-lg hover:bg-white/10 transition-colors">
              View All Branches
            </Link>
          </div>
        </div>
      </section>
    </>
  )
}