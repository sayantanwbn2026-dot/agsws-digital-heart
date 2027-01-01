import { useRef, useState } from "react";
import type { Swiper as SwiperInstance } from "swiper";
import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay } from "swiper/modules";

import "swiper/swiper-bundle.css";
import { testimonials as staticTestimonials } from "@/data/testimonials";
import FadeInUp from "../ui/FadeInUp";
import { useCMSList } from "@/hooks/useCMSList";
import { Quote } from "lucide-react";

const Testimonials = () => {
  const [activeIndex, setActiveIndex] = useState(0);
  const slider = useRef<SwiperInstance | null>(null);
  const { data: cmsTestimonials } = useCMSList<any>('cms_testimonials', [], {
    orderBy: { column: 'sort_order' }
  });
  const testimonials = cmsTestimonials.length
    ? cmsTestimonials.map((t: any) => ({
        quote: t.quote,
        author: t.name,
        role: t.role ?? '',
        initials: t.name?.split(' ').map((w: string) => w[0]).join('').slice(0, 2).toUpperCase() ?? 'AA',
      }))
    : staticTestimonials;

  if (!testimonials.length) return null;

  return (
    <section className="bg-white section">
      <div className="container">
        <FadeInUp className="text-center mb-14">
          <span className="label">Testimonials</span>
          <h2 className="text-[var(--dark)] mt-3 text-center">What People Say</h2>
        </FadeInUp>

        <div className="relative max-w-[760px] mx-auto pb-12">
          <Swiper
            modules={[Autoplay]}
            autoplay={{ delay: 5000, disableOnInteraction: false }}
            loop={testimonials.length > 1}
            onSwiper={(swiper) => { slider.current = swiper; }}
            spaceBetween={40}
            onSlideChange={(swiper) => setActiveIndex(swiper.realIndex)}
            className="w-full relative"
          >
            {testimonials.map((t, i) => (
              <SwiperSlide key={i}>
                <div className="text-center max-w-[640px] mx-auto px-6 relative">
                  <div className="w-12 h-12 rounded-2xl bg-[var(--teal-light)] flex items-center justify-center mx-auto mb-8">
                    <Quote size={20} className="text-[var(--teal)]" />
                  </div>
                  <p className="text-[clamp(17px,2vw,21px)] font-[500] text-[var(--dark)] italic leading-[1.85] mb-10">
                    "{t.quote}"
                  </p>
                  <div className="flex items-center justify-center gap-4">
                    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-[var(--teal)] to-[var(--teal-dark)] flex items-center justify-center text-white font-[700] text-[14px] shadow-[0_4px_12px_rgba(31,154,168,0.25)]">
                      {t.initials}
                    </div>
                    <div className="text-left">
                      <p className="font-[700] text-[15px] text-[var(--dark)]">{t.author}</p>
                      <p className="text-[12px] font-[500] text-[var(--teal)]">{t.role}</p>
                    </div>
                  </div>
                </div>
              </SwiperSlide>
            ))}
          </Swiper>

          {testimonials.length > 1 && <div className="mt-10 flex justify-center items-center gap-2 relative z-20">
            {testimonials.map((_, i) => (
              <button
                key={i}
                onClick={() => slider.current?.slideToLoop(i)}
                className={`transition-all duration-300 rounded-full ${
                  activeIndex === i
                    ? "w-8 h-2 bg-[var(--teal)]"
                    : "w-2 h-2 bg-[var(--teal)]/20 hover:bg-[var(--teal)]/40"
                }`}
                aria-label={`Go to slide ${i + 1}`}
              />
            ))}
          </div>}
        </div>
      </div>
    </section>
  );
};

export default Testimonials;
