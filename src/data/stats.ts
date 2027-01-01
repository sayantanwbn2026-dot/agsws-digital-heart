import { IS_DEMO } from "@/lib/demo-mode";

// Sample content for the prototype. A live build gets an empty list, so nothing
// invented is ever published: see lib/sample-content.ts.
export const stats = IS_DEMO ? [
  { targetValue: 2400, label: "Patients Supported", suffix: "+" },
  { targetValue: 850, label: "Children Educated", suffix: "+" },
  { targetValue: 120, label: "Families Registered", suffix: "+" },
  { targetValue: 6, label: "Years of Service", suffix: "" },
  { targetValue: 48, label: "Funds Distributed", suffix: "L+", prefix: "₹" },
] : [];
