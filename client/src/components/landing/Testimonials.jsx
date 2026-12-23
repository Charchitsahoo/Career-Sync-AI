import Reveal from './Reveal.jsx';
import SpotlightCard from './SpotlightCard.jsx';

// Samples until real people agree to be quoted. When you replace one with a real
// quote, add the person's name and take away the "Sample" label.
const QUOTES = [
  [
    'I knew my resume was short on numbers. I did not know it left out three skills I use every week.',
    'Final-year student',
  ],
  [
    'I stopped guessing which job to apply for first. The match list showed where I was already close.',
    'Career changer',
  ],
  [
    'The roadmap gave me one thing to learn next, not a list of forty courses.',
    'Junior developer',
  ],
];

export default function Testimonials() {
  return (
    <section
      aria-labelledby="stories-title"
      className="mx-auto max-w-7xl px-5 py-24 sm:px-8 sm:py-32"
    >
      <Reveal className="max-w-2xl">
        <h2 id="stories-title" className="display text-4xl text-frost sm:text-5xl">
          What we want you to be able to say.
        </h2>
        <p className="mt-6 text-lg leading-relaxed text-mist">
          These are sample quotes, not real customers. Yours could be the first real one.
        </p>
      </Reveal>

      <ul className="mt-12 grid gap-4 lg:grid-cols-3 lg:gap-5">
        {QUOTES.map(([quote, role], index) => (
          <li key={role}>
            <Reveal delay={index * 0.1} className="h-full">
              <SpotlightCard className="p-7 sm:p-8">
                <figure className="flex h-full flex-col">
                  <blockquote className="text-xl leading-relaxed font-medium tracking-tight text-pretty text-frost">
                    {quote}
                  </blockquote>
                  <figcaption className="mt-auto flex items-center justify-between gap-4 pt-8 text-mist">
                    {role}
                    <span className="rounded-full border border-ember/35 px-2.5 py-0.5 text-sm text-ember">
                      Sample
                    </span>
                  </figcaption>
                </figure>
              </SpotlightCard>
            </Reveal>
          </li>
        ))}
      </ul>
    </section>
  );
}
