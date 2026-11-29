import { Link } from 'react-router';
import { ArrowUpRight, Star } from 'lucide-react';
import { cn } from '@/lib/utils';

/**
 * Photo-topped testimonial card, adapted from a 21st.dev component.
 * Uses the site's own fonts and tokens. The photo shows the kind of piece
 * the customer wrote about (a real catalogue image), never a stock portrait.
 */
export type Testimonial = {
  quote: string;
  name: string;
  place: string;
  image: string;
  imageAlt: string;
  shop: { label: string; to: string };
};

export function TestimonialCard({ t, className }: { t: Testimonial; className?: string }) {
  return (
    <figure className={cn('group flex flex-col overflow-hidden rounded-[24px] bg-primary text-primary-foreground', className)}>
      <div className="relative -mt-px overflow-hidden rounded-[24px]">
        <img
          src={t.image}
          alt={t.imageAlt}
          loading="lazy"
          className="h-[270px] w-full rounded-[24px] object-cover transition-transform duration-700 ease-[var(--ease-out-expo)] group-hover:scale-105"
        />
        <div className="pointer-events-none absolute bottom-0 z-10 h-48 w-full bg-gradient-to-t from-primary to-transparent" />
        <span className="absolute top-4 left-4 z-10 flex gap-0.5 rounded-full bg-primary/70 px-2.5 py-1.5 backdrop-blur" aria-label="Rated 5 out of 5">
          {Array.from({ length: 5 }, (_, i) => <Star key={i} className="size-3 fill-accent" strokeWidth={0} />)}
        </span>
      </div>
      <div className="flex flex-1 flex-col px-5 pb-5">
        <blockquote className="border-b border-primary-foreground/15 pb-5 font-medium leading-relaxed">“{t.quote}”</blockquote>
        <figcaption className="mt-4 flex items-end justify-between gap-4">
          <span>
            <span className="block">{t.name}</span>
            <span className="block text-sm text-primary-foreground/60">{t.place}</span>
          </span>
          <Link to={t.shop.to} className="inline-flex shrink-0 items-center gap-1 text-sm font-medium text-accent underline-offset-4 hover:underline">
            {t.shop.label} <ArrowUpRight className="size-3.5" />
          </Link>
        </figcaption>
      </div>
    </figure>
  );
}
