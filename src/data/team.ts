import { IS_DEMO } from "@/lib/demo-mode";

// Sample content for the prototype. A live build gets an empty list, so nothing
// invented is ever published: see lib/sample-content.ts.
export const team = IS_DEMO ? [
  {
    name: "Rajesh Kumar Sharma",
    role: "Founder & President",
    bio: "A Kolkata native with 15 years in social work, Rajesh founded AGSWS to bridge the gap between NRKs and their aging parents. His vision drives every initiative.",
    initials: "RS",
    color: "teal",
  },
  {
    name: "Dr. Ananya Sen",
    role: "Director of Medical Programs",
    bio: "A former public health researcher, Dr. Sen oversees all medical aid operations, hospital partnerships, and the emergency response network across Kolkata.",
    initials: "AS",
    color: "purple",
  },
  {
    name: "Sourav Ghosh",
    role: "Head of Education",
    bio: "With a decade in grassroots education, Sourav designs and manages scholarship programs, community libraries, and school enrollment drives.",
    initials: "SG",
    color: "yellow",
  },
  {
    name: "Meera Chatterjee",
    role: "Operations & Finance",
    bio: "Meera ensures every rupee is tracked, reported, and maximized. She handles donor relations, compliance, and financial transparency.",
    initials: "MC",
    color: "beige",
  },
] : [];
