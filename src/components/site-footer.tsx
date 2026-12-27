import { whatsapp } from "@/lib/contact";

export function SiteFooter() {
  return (
    <footer className="mt-auto bg-night text-white">
      <div className="grid gap-10 px-(--gutter) py-16 sm:grid-cols-2">
        <section>
          <h2 className="text-2xl">About us</h2>
          <p className="mt-3 max-w-[55ch] text-white/75">
            Musabok Automobiles Limited is an established automobile business in Ibadan. We sell
            Tokunbo cars, find cars on request, and rent cars, self-drive or with a driver.
          </p>
        </section>
        <section id="contact" className="scroll-mt-24">
          <h2 className="text-2xl">Contact</h2>
          <p className="mt-3 text-white/75">KM 8 New Ife Road, Ibadan, Oyo State</p>
          <a
            href={whatsapp("Hello, I am on your website and I have a question about your cars.")}
            className="mt-2 inline-flex min-h-11 items-center underline underline-offset-4 focus-visible:outline-white"
          >
            WhatsApp +1 (917) 365-8073
          </a>
        </section>
      </div>
    </footer>
  );
}