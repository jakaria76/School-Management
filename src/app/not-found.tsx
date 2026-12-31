import Link from "next/link";
import { Crest } from "@/components/crest";
import { getT } from "@/lib/i18n/server";

export default async function NotFound() {
  const t = await getT();
  return (
    <main className="grid min-h-dvh place-items-center bg-brand-tint p-5 text-center">
      <div>
        <Crest className="mx-auto h-20" />
        <h1 className="title mt-6">{t("পাতাটি পাওয়া যায়নি")}</h1>
        <p className="mt-3 text-lg text-muted">{t("ঠিকানাটি ভুল হতে পারে, অথবা পাতাটি সরিয়ে নেওয়া হয়েছে।")}</p>
        <Link href="/" className="btn btn-brand mt-7">{t("প্রথম পাতায় যান")}</Link>
      </div>
    </main>
  );
}
