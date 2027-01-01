import { describe, expect, it } from "vitest";
import { hideGoldenAge, stripGoldenAge } from "@/lib/goldenage";

describe("stripGoldenAge", () => {
  it.each([
    ["Support medical aid, education, or GoldenAge Care.", "Support medical aid or education."],
    ["medical aid, education, and GoldenAge Care in Kolkata", "medical aid and education in Kolkata"],
    ["providing medical aid, education support, and GoldenAge elderly care for families", "providing medical aid and education support for families"],
    ["Medical aid and GoldenAge Care", "Medical aid"],
    ["Medical Aid, Education Support, and Parent Registration.", "Medical Aid and Education Support."],
    ["Medical aid, GoldenAge Care, and education", "Medical aid and education"],
    ["We help families. GoldenAge Care looks after parents. Join us.", "We help families. Join us."],
    ["Nothing to change here.", "Nothing to change here."],
    ["<p>GoldenAge Care</p>", "<p>GoldenAge Care</p>"],
  ])("%s", (input, expected) => expect(stripGoldenAge(input)).toBe(expected));
});

describe("hideGoldenAge", () => {
  it("drops items about the programme and keeps the rest", () => {
    const icon = { $$typeof: Symbol.for("react.forward_ref"), render: () => null };
    const input = {
      heading: "Choose Your Cause",
      items: [
        { title: "Medical Aid", icon },
        { title: "GoldenAge Care" },
        { title: "Enrol", link: "/register-parent" },
        { question: "How are funds used?", answer: "On medical aid, education and GoldenAge Care." },
      ],
    };
    const before = JSON.stringify(input);
    const out = hideGoldenAge(input);
    expect(out.items.map((i) => i.title ?? i.question)).toEqual(["Medical Aid", "How are funds used?"]);
    expect(out.items[1].answer).toBe("On medical aid and education.");
    expect(out.items[0].icon).toBe(icon);
    expect(JSON.stringify(input)).toBe(before);
  });
});
