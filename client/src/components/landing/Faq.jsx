import { Plus } from 'lucide-react';
import { useState } from 'react';
import Collapse from './Collapse.jsx';
import Reveal from './Reveal.jsx';

const QUESTIONS = [
  [
    'Is CareerSync AI free?',
    'Yes. You can create an account and use every feature for free. Each AI feature allows up to 10 requests an hour, so there is room for everyone.',
  ],
  [
    'Is the ATS score the one an employer sees?',
    'No. Every employer sets up its own system, and nobody outside can see that score. Ours is an AI-generated estimate that compares your resume with one job description. Use it to guide your edits, not to predict a decision.',
  ],
  [
    'What happens to my resume?',
    'We read the text, save it to your account and discard the file. When you ask for an analysis, the text is sent to Google Gemini, and Google may use text from its free service to improve its products. Other users can never see your resumes or results, and you can delete a resume at any time.',
  ],
  [
    'Can the AI invent skills I don’t have?',
    'A skill counts as matched only when words in your resume support it. If the AI claims something your resume does not show, we mark it as missing.',
  ],
  [
    'Which files can I upload?',
    'PDF and DOCX files up to 5 MB. The text must be selectable, so a scan or a photo of a resume cannot be read.',
  ],
  [
    'Where do the job listings come from?',
    'Our team adds them by hand. A listing can close at any time, so check the employer’s page before you apply. For any other job, paste its description into the ATS checker.',
  ],
];

function Question({ id, question, answer, isOpen, onToggle }) {
  return (
    <li className="border-b border-white/10">
      <h3>
        <button
          type="button"
          id={`${id}-question`}
          aria-expanded={isOpen}
          aria-controls={`${id}-answer`}
          onClick={onToggle}
          className="group flex w-full items-center justify-between gap-6 rounded-lg py-6 text-left text-lg font-semibold tracking-tight text-frost transition-colors hover:text-mint focus-visible:outline-2 focus-visible:outline-mint sm:text-xl"
        >
          {question}
          <span
            className={`grid size-9 shrink-0 place-items-center rounded-full border transition duration-500 ${isOpen ? 'rotate-45 border-mint bg-mint text-ink-950' : 'border-white/20 text-frost group-hover:border-mint'}`}
          >
            <Plus aria-hidden="true" className="size-4.5" />
          </span>
        </button>
      </h3>
      <Collapse
        id={`${id}-answer`}
        isOpen={isOpen}
        role="region"
        aria-labelledby={`${id}-question`}
      >
        <p className="max-w-2xl pb-7 text-lg leading-relaxed text-pretty text-mist">{answer}</p>
      </Collapse>
    </li>
  );
}

export default function Faq() {
  const [open, setOpen] = useState(0);

  return (
    <section
      id="faq"
      aria-labelledby="faq-title"
      className="mx-auto grid max-w-7xl gap-10 px-5 py-24 sm:px-8 sm:py-32 lg:grid-cols-[1fr_1.7fr] lg:gap-20"
    >
      <Reveal className="lg:sticky lg:top-32 lg:self-start">
        <h2 id="faq-title" className="display text-4xl text-frost sm:text-5xl">
          Good questions, straight answers.
        </h2>
      </Reveal>
      <Reveal delay={0.1}>
        <ul className="border-t border-white/10">
          {QUESTIONS.map(([question, answer], index) => (
            <Question
              key={question}
              id={`faq-${index}`}
              question={question}
              answer={answer}
              isOpen={open === index}
              onToggle={() => setOpen(open === index ? null : index)}
            />
          ))}
        </ul>
      </Reveal>
    </section>
  );
}
