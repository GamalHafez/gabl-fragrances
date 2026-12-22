import { Eyebrow, SectionHeading } from "@/components/ui/home";
import { getApprovedReviews } from "@/server/modules/reviews/reviews.queries";
import { TestimonialsMarquee } from "./TestimonialsMarquee";

const TESTIMONIALS_LIMIT = 6;

export const Testimonials = async () => {
  const testimonials = await getApprovedReviews(TESTIMONIALS_LIMIT);
  if (!testimonials.length) return null;

  return (
    <section id="testimonials" aria-label="Customer reviews">
      <div className="mx-auto max-w-3xl text-center">
        <Eyebrow eyebrow="Reviews" />
        <SectionHeading title="What Our Customers Say" />
      </div>

      <TestimonialsMarquee testimonials={testimonials} />
    </section>
  );
};
