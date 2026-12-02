import { Container, Eyebrow, Section } from '@/components/layout/primitives'
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion'

export type FaqItem = {
  question: string
  answer: string
}

export function FaqSection({
  id = 'faq',
  eyebrow = 'Giải đáp nhanh',
  heading = 'Câu hỏi thường gặp',
  description,
  items,
  tone = 'cream',
}: {
  id?: string
  eyebrow?: string
  heading?: string
  description?: string
  items: readonly FaqItem[]
  tone?: 'cream' | 'olive'
}) {
  return (
    <Section id={id} tone={tone} aria-labelledby={`${id}-heading`}>
      <Container>
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <Eyebrow>{eyebrow}</Eyebrow>
            <h2 id={`${id}-heading`} className="mt-3">
              {heading}
            </h2>
            {description ? (
              <p className="mt-4 max-w-prose text-base text-brand-ink/85">{description}</p>
            ) : null}
          </div>
          <div className="lg:col-span-8">
            <Accordion type="single" collapsible className="border-t border-brand-ink/20">
              {items.map((item, idx) => (
                <AccordionItem
                  key={item.question}
                  value={`faq-${idx}`}
                  className="border-b border-brand-ink/20"
                >
                  <AccordionTrigger className="min-h-14 py-5 text-left text-base font-bold text-brand-forest hover:no-underline hover:opacity-80">
                    {item.question}
                  </AccordionTrigger>
                  <AccordionContent className="pb-6 text-base leading-relaxed text-brand-ink/90">
                    {item.answer}
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </div>
        </div>
      </Container>
    </Section>
  )
}
