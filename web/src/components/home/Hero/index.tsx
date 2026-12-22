import { ChevronRight } from "lucide-react";
import { AnnouncementBar } from "./AnnouncementBar";
import Image from "next/image";
import Link from "next/link";

const Hero = () => {
  return (
    <>
      <section className="relative h-[80vh] w-full md:h-[60vh] lg:h-[80vh]">
        {/* Mobile */}
        <Image
          priority
          fill
          src="/images/mobile-banner.jpg"
          alt="Gabal Fragrances collection"
          className="block object-cover md:hidden"
          sizes="(max-width: 767px) 100vw, 1px"
        />
        {/* Desktop */}
        <Image
          priority
          fill
          src="/images/desktop-banner.png"
          aria-hidden="true"
          alt="Gabal Fragrances collection"
          className="hidden object-cover lg:block"
          sizes="(min-width: 1024px) 100vw, 1px"
        />
        {/* Tablet */}
        <Image
          priority
          fill
          src="/images/tablet-banner.png"
          alt="Gabal Fragrances collection"
          aria-hidden="true"
          className="hidden object-cover md:block lg:hidden"
          sizes="(min-width: 768px) and (max-width: 1023px) 100vw, 1px"
        />

        <Link
          href="/collections"
          className="group hover:border-brand-300 hover:bg-brand-700 absolute top-[88%] left-1/2 inline-flex -translate-x-1/2 -translate-y-1/2 items-center gap-1 rounded-md bg-white/15 px-5 py-3 text-sm font-semibold tracking-wide text-white backdrop-blur-md transition-all duration-300 hover:translate-y-[-54%] hover:shadow-[0_10px_40px_rgba(0,0,0,0.35)] active:scale-95 md:top-[70%] md:left-[23%] md:px-9 md:py-4 md:text-base lg:top-[77%]"
        >
          Shop Collection
          <ChevronRight className="h-5 w-5 transition-transform duration-300 group-hover:translate-x-1" />
        </Link>
      </section>
      <AnnouncementBar />
    </>
  );
};

export default Hero;
