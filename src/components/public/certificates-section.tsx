"use client";

import Image from "next/image";
import { AwardIcon, ExternalLinkIcon } from "lucide-react";
import { useLanguage } from "@/components/public/language-provider";
import { asBilingualText } from "@/lib/cms-mappers";
import type { CertificateRow } from "@/types/database";

export function CertificatesSection({ certificates }: { certificates: CertificateRow[] }) {
  const { locale, t } = useLanguage();

  return (
    <section id="certificates" className="scroll-mt-24 px-4 py-16 sm:px-6 sm:py-20">
      <div className="mx-auto max-w-6xl">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-sky-600 dark:text-sky-400">
              {t("Sertifikat", "Certificates")}
            </p>
            <h2 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
              {t("Kredensial & pencapaian", "Credentials & achievements")}
            </h2>
          </div>
          <p className="max-w-md text-sm text-slate-500 dark:text-slate-400">
            {t(
              "Sertifikasi dan pengakuan yang memverifikasi kompetensi teknis serta kontribusi nyata.",
              "Certifications and recognitions that verify technical competence and real contribution.",
            )}
          </p>
        </div>

        {certificates.length === 0 ? (
          <div className="mt-8 rounded-2xl border border-dashed border-slate-300 bg-white/50 p-10 text-center text-sm text-slate-500 backdrop-blur-md dark:border-slate-700 dark:bg-slate-900/40 dark:text-slate-400">
            {t("Belum ada sertifikat.", "No certificates yet.")}
          </div>
        ) : (
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {certificates.map((certificate) => {
              const title = asBilingualText(certificate.title);
              const localizedTitle = locale === "id" ? title.id || title.en : title.en || title.id;
              const year = certificate.issue_date?.slice(0, 4) || certificate.issue_date;

              return (
                <article
                  key={certificate.id}
                  className="group flex flex-col overflow-hidden rounded-2xl border border-white/70 bg-white/65 shadow-[0_20px_60px_-45px_rgba(2,132,199,0.55)] backdrop-blur-xl transition duration-300 hover:-translate-y-1 hover:shadow-[0_30px_70px_-40px_rgba(2,132,199,0.5)] dark:border-sky-400/15 dark:bg-slate-900/55"
                >
                  <div className="relative aspect-[4/3] w-full overflow-hidden bg-gradient-to-br from-sky-100 to-indigo-100 dark:from-slate-800 dark:to-slate-900">
                    <Image
                      src={certificate.image_url}
                      alt={localizedTitle}
                      fill
                      className="object-cover transition duration-500 group-hover:scale-105"
                      sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950/50 via-transparent to-transparent opacity-70" />
                    <span className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-full border border-white/30 bg-white/20 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-white backdrop-blur-md">
                      <AwardIcon className="size-3" />
                      {year}
                    </span>
                  </div>

                  <div className="flex flex-1 flex-col p-4">
                    <h3 className="line-clamp-2 text-sm font-bold leading-snug text-slate-900 dark:text-white">
                      {localizedTitle}
                    </h3>
                    <p className="mt-1 text-xs font-medium text-sky-700 dark:text-sky-300">{certificate.issuer}</p>
                    <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">{certificate.issue_date}</p>

                    {certificate.credential_url ? (
                      <a
                        href={certificate.credential_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-3 inline-flex items-center gap-1.5 text-[11px] font-bold text-sky-600 transition hover:text-sky-700 dark:text-sky-400 dark:hover:text-sky-300"
                      >
                        {t("Verifikasi kredensial", "Verify credential")}
                        <ExternalLinkIcon className="size-3.5" />
                      </a>
                    ) : (
                      <span className="mt-3 text-[11px] text-slate-400 dark:text-slate-500">
                        {t("Kredensial terlampir", "Credential attached")}
                      </span>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
