import { IS_DEMO } from "@/lib/demo-mode";

const sampleFaqs = [
  { question: "What payment methods do you accept?", answer: "We accept credit and debit cards (Visa, Mastercard, American Express, RuPay) via our secure Stripe-powered checkout. All transactions are SSL encrypted.", category: "Donations" },
  { question: "How is my donation used?", answer: "78% of all donations go directly to program costs (medical aid, education materials, emergency response). 12% covers operations, and 10% goes to administration. We publish quarterly financial reports for full transparency.", category: "Donations" },
  { question: "Will I get a receipt for my donation?", answer: "Yes. A confirmation receipt is emailed to you immediately after a successful payment. It contains your donation amount, payment ID, and the cause you supported.", category: "Donations" },
  { question: "Can I get a refund on my donation?", answer: "Donations are non-refundable as they are immediately allocated to active programs. However, if there was a payment error or duplicate charge, please contact us within 7 days and we'll process a refund.", category: "Donations" },
  { question: "What is GoldenAge Care?", answer: "GoldenAge Care is designed for Non-Resident Kolkatans (NRKs) whose elderly parents live alone in Kolkata. By registering, we become your parent's local emergency contact, coordinating medical care, hospital admissions, and providing regular wellness check-ins.", category: "GoldenAge Care" },
  { question: "What does the ₹100 registration fee cover?", answer: "The one-time ₹100 fee covers administrative processing, SMS alert setup, coordinator assignment, and registration card printing. It's a platform maintenance fee, not a service charge.", category: "GoldenAge Care" },
  { question: "How quickly can you respond in an emergency?", answer: "Our average emergency response time is under 2 hours within Kolkata. We have a 24/7 helpline and a network of coordinators across major localities. Hospital admissions are facilitated through our partner network.", category: "GoldenAge Care" },
  { question: "Can I register both parents?", answer: "Yes. Each parent requires a separate registration. You can register multiple family members — parents, grandparents, or any elderly relative living in Kolkata.", category: "GoldenAge Care" },
  { question: "When was AGSWS founded?", answer: "AGSWS was founded in 2020 in Kolkata, West Bengal. We started with a small team of 4 volunteers and have since grown to support over 2,400 patients and 850 children across the city.", category: "About AGSWS" },
  { question: "Is AGSWS a registered NGO?", answer: "Yes. AGSWS is registered under the West Bengal Societies Registration Act. All registration documents are available on our Resources page.", category: "About AGSWS" },
  { question: "How can I volunteer with AGSWS?", answer: "We welcome volunteers for medical coordination, education tutoring, field work, and administrative support. Visit our Contact page and fill out the volunteer interest form. We'll match you with a role based on your skills and availability.", category: "About AGSWS" },
  { question: "Do you accept international donations?", answer: "Currently, we accept donations from Indian bank accounts and cards. We are in the process of applying for FCRA registration to accept foreign contributions. Please check back or contact us for updates.", category: "About AGSWS" },
];

// What a live site says until questions are written in the CMS: only things the
// site itself does, no claims about registration, spending or response times.
const liveFaqs = [
  { question: "What payment methods do you accept?", answer: "Donations are taken through Stripe's secure checkout, which shows the cards and other payment methods available to you.", category: "Donations" },
  { question: "How do I know my donation arrived?", answer: "You are taken to a confirmation page once the payment goes through. Keep the reference shown there: you can look up your donation with it on the Track Donation page.", category: "Donations" },
  { question: "Can I choose what my donation supports?", answer: "Yes. Choose Medical Aid or Education Support when you donate.", category: "Donations" },
  { question: "What if I was charged twice or made a mistake?", answer: "Write to us from the Contact page with your payment reference. Our Refund Policy explains how refunds are handled.", category: "Donations" },
  { question: "How can I ask for help?", answer: "Fill in the form on the Apply for Support page for medical or education help. You will get a reference number to follow your application with.", category: "Support" },
  { question: "How can I volunteer?", answer: "Choose a role on the Contact page and send us your details. We will get in touch with you.", category: "About AGSWS" },
  { question: "Can my company work with you?", answer: "Yes. Send us a proposal from the CSR Partnership page.", category: "About AGSWS" },
];

export const faqs = IS_DEMO ? sampleFaqs : liveFaqs;
