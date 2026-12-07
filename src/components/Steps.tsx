export interface Step {
  title: string;
  text: string;
}

/** A numbered sequence. Use only when the order matters. */
export default function Steps({ steps, tone = 'light' }: { steps: Step[]; tone?: 'light' | 'tint' }) {
  return (
    <ol className="grid gap-x-8 gap-y-7 sm:grid-cols-2 sm:gap-y-10 lg:grid-cols-4">
      {steps.map((step, index) => (
        <li key={step.title} className="flex gap-4 sm:block">
          <span
            className={`flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-full text-xl font-bold ${
              tone === 'tint' ? 'bg-primary-700 text-white' : 'bg-primary-100 text-primary-800'
            }`}
            aria-hidden="true"
          >
            {index + 1}
          </span>
          <div>
            <h3 className="text-xl font-bold text-gray-900 sm:mt-5">
              <span className="sr-only">Step {index + 1}: </span>
              {step.title}
            </h3>
            <p className="mt-1.5 text-gray-700 sm:mt-2">{step.text}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}

export const gettingStartedSteps: Step[] = [
  {
    title: 'Get in touch',
    text: 'Call, send a message or book a free consultation. Tell us what you are looking for.',
  },
  {
    title: 'We talk it through',
    text: 'We go through your NDIS plan and goals with you, and with anyone you want beside you.',
  },
  {
    title: 'We put it in writing',
    text: 'You get a service agreement that sets out your supports, what they cost and how to change or end them.',
  },
  {
    title: 'Support starts',
    text: 'You meet your support worker and your supports begin. Tell us early if anything is not right.',
  },
];
