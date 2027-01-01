import Link from "next/link";
import { PageFrame } from "@/components/site/PageFrame";
import { PageHero } from "@/components/site/PageHero";
import { CtaBand } from "@/components/site/CtaBand";
import { SectionHeading } from "@/components/site/SectionHeading";
import { InsightCard } from "@/components/site/InsightCard";
import { ContentBand } from "@/components/site/ContentBand";
import { listInsights } from "@/lib/content";
import { pageMetadata } from "@/lib/metadata";

export const revalidate = 300;

export const metadata = pageMetadata({
  title: "Business IT Guides & Resources",
  description:
    "Read practical guides from Infeara's engineering team on managed IT, cybersecurity, cloud migration and reliable infrastructure operations.",
  path: "/insights",
});

export default async function InsightsPage() {
  const insights = await listInsights();
  const [featured, ...rest] = insights;

  return (
    <PageFrame>
      <PageHero
        eyebrow="Technical resources"
        title="Practical guides for running business IT."
        intro="Clear guidance on the systems and decisions that keep business technology secure, supportable and recoverable."
        crumbs={[{ label: "Technical resources", href: "/insights" }]}
        primary={{ label: "Talk to an expert", href: "/contact" }}
      />

      <section className="bg-ivory py-20 md:py-28">
        <div className="shell">
          {featured ? (
            <div className="border-b border-navy/10 pb-14">
              <p className="eyebrow text-coral-ink">Featured guide</p>
              <h2 className="mt-4 max-w-[24ch] font-display text-[clamp(1.9rem,3.4vw,2.9rem)] font-medium leading-[1.05] tracking-[-0.03em] text-navy">
                {featured.title}
              </h2>
              <p className="mt-5 max-w-[40rem] text-[1rem] leading-relaxed text-charcoal/75">
                {featured.excerpt}
              </p>
              <p className="mt-6 inline-flex rounded-sm bg-blue/10 px-3 py-1 font-heading text-[10px] font-semibold uppercase tracking-[0.14em] text-blue">
                {featured.category}
              </p>
              <Link href={`/insights/${featured.slug}`} className="btn-solid mt-8 text-sm">
                View guide
                <span className="sr-only"> about {featured.title}</span>
                <span aria-hidden="true">→</span>
              </Link>
            </div>
          ) : null}

          {/* One picture, between the featured guide and the library, at the width of the shell.
              It sits in the flow of the page rather than beside the text. */}
          <ContentBand
            bandKey="/insights"
            label="IT operations"
            caption="Engineers reviewing a network diagram together: the shape most of the work behind these guides takes."
            className="mb-14"
          />

          <div className={featured ? "mt-14" : ""}>
            <SectionHeading eyebrow="Resource library" title="Guidance for common IT challenges." />

            {rest.length > 0 ? (
              <div className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
                {rest.map((insight) => (
                  <InsightCard key={insight.slug} insight={insight} />
                ))}
              </div>
            ) : (
              <p className="mt-8 max-w-[36rem] text-[0.95rem] leading-relaxed text-charcoal/70">
                More practical guides are in preparation. The current library covers managed services, cloud migration
                and recovery testing.
              </p>
            )}
          </div>
        </div>
      </section>

      <CtaBand
        title="Need guidance for your environment?"
        body="Talk with our team about the systems, risks and support needs you are working through."
        primary={{ label: "Contact Infeara", href: "/contact" }}
        secondary={{ label: "See our approach", href: "/approach" }}
      />
    </PageFrame>
  );
}
