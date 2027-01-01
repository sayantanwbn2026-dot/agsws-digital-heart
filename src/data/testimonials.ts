import { IS_DEMO } from "@/lib/demo-mode";

// Sample content for the prototype. A live build gets an empty list, so nothing
// invented is ever published: see lib/sample-content.ts.
export const testimonials = IS_DEMO ? [
  {
    quote: "I live in Dubai and my parents are in Kolkata. AGSWS gives me peace of mind I never thought possible. When my father had a medical emergency, they were there before I could even book a flight.",
    author: "Amit Roy",
    role: "NRK Donor from Dubai",
    initials: "AR",
  },
  {
    quote: "The transparency is what convinced me. I received a detailed report on exactly how my ₹10,000 was used. No other NGO has ever done that for me.",
    author: "Sunita Patel",
    role: "Monthly Donor from Mumbai",
    initials: "SP",
  },
  {
    quote: "My daughter sponsored through AGSWS is now reading fluently. She sends me letters. This organization truly changes lives, one child at a time.",
    author: "Ramesh Banerjee",
    role: "Education Sponsor from Bengaluru",
    initials: "RB",
  },
  {
    quote: "As a doctor volunteering with AGSWS, I've seen firsthand how efficiently they operate. Every resource reaches the patient. No bureaucratic waste.",
    author: "Dr. Priya Mukherjee",
    role: "Medical Volunteer, Kolkata",
    initials: "PM",
  },
  {
    quote: "Registering my mother was the best decision. The ₹100 fee is nothing compared to the security of knowing someone will be there for her when I can't.",
    author: "Vikram Das",
    role: "Parent of Registered Elder",
    initials: "VD",
  },
] : [];
