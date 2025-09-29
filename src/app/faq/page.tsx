import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';

const faqs = [
  {
    question: "What is KrishiSetu?",
    answer: "KrishiSetu is an AI-powered platform designed to empower farmers by providing tools for crop management, direct access to markets, and a supportive community. Our goal is to make farming more profitable and sustainable."
  },
  {
    question: "How does the AI Crop Doctor work?",
    answer: "You simply upload a clear photo of your crop (especially the affected parts). Our AI model, trained on a massive dataset of plant images, analyzes the photo to identify potential diseases, pests, or nutrient deficiencies and provides you with an instant advisory and treatment recommendations."
  },
  {
    question: "How do I sell my produce on the marketplace?",
    answer: "Once you are a verified farmer, you can go to the 'My Produce' section in your dashboard to list your crops. You'll need to provide details like crop name, quantity available, and price. Buyers can then see your listing and send you a purchase inquiry directly."
  },
  {
    question: "Is there a fee to use KrishiSetu?",
    answer: "Signing up and listing produce is free for farmers. We charge a small, transparent platform service fee on successful transactions, which helps us maintain and improve the platform. This fee is clearly shown in the payment breakdown before a buyer pays."
  },
  {
    question: "What is the Trust Score?",
    answer: "The Trust Score is a dynamic rating that represents your reliability and credibility on the platform. It's built from your verification status, transaction history, buyer ratings, and other factors. A higher Trust Score can lead to more inquiries and better opportunities."
  },
  {
    question: "Who can I connect with in the Community Forum?",
    answer: "The Community Forum is a space for everyone on the platform. You can connect with fellow farmers from different regions, get advice from agricultural experts who are part of our network, and even interact with buyers to understand market demands better."
  }
];

export default function FaqPage() {
  return (
    <div className="container mx-auto px-4 py-12 max-w-3xl">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold tracking-tight">Frequently Asked Questions</h1>
        <p className="mt-4 text-lg text-muted-foreground">
          Have questions? We've got answers.
        </p>
      </div>

      <Accordion type="single" collapsible className="w-full">
        {faqs.map((faq, index) => (
          <AccordionItem value={`item-${index}`} key={index}>
            <AccordionTrigger className="text-lg text-left">{faq.question}</AccordionTrigger>
            <AccordionContent className="text-base text-muted-foreground">
              {faq.answer}
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </div>
  );
}
