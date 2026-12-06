export default function JsonLd({
  data,
}: {
  data: Record<string, unknown>;
}) {
  const safeJson = JSON.stringify(data).replace(/</g, "\\u003c");
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: safeJson }}
    />
  );
}

export function buildOrganizationJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "EducationalOrganization",
    name: "SMK Marhas Margahayu",
    alternateName: "SMK Pusat Keunggulan Marhas Margahayu",
    url: "https://smkmarhas.sch.id",
    logo: "https://smkmarhas.sch.id/images/logo-marhas.webp",
    image: "https://smkmarhas.sch.id/images/og-marhas.webp",
    description:
      "SMK Pusat Keunggulan di Kabupaten Bandung dengan Program Keahlian Pengembangan Perangkat Lunak dan Gim (PPLG) serta Teknik Mesin Plus Otomotif.",
    telephone: "+62-811-2120-040",
    email: "smkmarhasmargahayu2004@gmail.com",
    address: {
      "@type": "PostalAddress",
      streetAddress: "Jl. Terusan Kopo No.385/299, Margahayu Selatan",
      addressLocality: "Margahayu",
      addressRegion: "Jawa Barat",
      postalCode: "40226",
      addressCountry: "ID",
    },
    sameAs: [
      "https://www.instagram.com/marhasupdate/",
      "https://www.tiktok.com/@marhasupdate",
      "https://www.youtube.com/@smkmarhasmargahayu",
    ],
  };
}
