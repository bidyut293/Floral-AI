export interface WorkRole {
  slug: string;
  title: string;
  type: "Part-time" | "Full-time" | "Freelance" | "Remote";
  location: string;
  summary: string;
  responsibilities: string[];
  looking: string[];
  pay: string;
}

export interface Workshop {
  slug: string;
  title: string;
  level: "Absolute beginner" | "Beginner" | "Improver";
  format: "Online, live" | "Online, self-paced" | "In person";
  duration: string;
  price: number;
  /** Struck-through price where there's an intro offer. */
  compareAtPrice?: number;
  summary: string;
  includes: string[];
  outcome: string;
}

/**
 * Open roles.
 *
 * Deliberately honest about scale — this is a two-person studio, so these are
 * small, real openings rather than a corporate careers page.
 */
export const workRoles: WorkRole[] = [
  {
    slug: "crochet-maker",
    title: "Crochet Maker",
    type: "Freelance",
    location: "Remote, anywhere in India",
    summary:
      "Make pieces to our patterns from home, at your own pace. This is how we scale without a factory — more hands, same standard.",
    responsibilities: [
      "Work to our written patterns and tension guide",
      "Make batches of 10–50 pieces per commission",
      "Photograph finished work before dispatch",
      "Post completed batches to us (postage reimbursed)",
    ],
    looking: [
      "Confident with basic stitches — chain, single, double, treble",
      "Even, consistent tension across a batch",
      "Able to commit to an agreed date",
    ],
    pay: "Per piece, ₹80–₹450 depending on complexity",
  },
  {
    slug: "workshop-assistant",
    title: "Workshop Assistant",
    type: "Part-time",
    location: "Online",
    summary:
      "Help run our live online workshops — keeping an eye on the chat, spotting who's stuck, and giving a hand where the tutor can't be in two places.",
    responsibilities: [
      "Support 2–3 live sessions a week",
      "Answer questions in chat during class",
      "Follow up with anyone who fell behind",
      "Help prep kits and materials lists",
    ],
    looking: [
      "Comfortable teaching crochet to complete beginners",
      "Patient, clear communicator",
      "Reliable internet and a webcam",
    ],
    pay: "₹600 per session",
  },
  {
    slug: "packing-dispatch",
    title: "Packing & Dispatch Helper",
    type: "Part-time",
    location: "In person, West Bengal",
    summary:
      "Help us get orders out the door properly — checking, wrapping, labelling and posting. The last pair of eyes before a parcel leaves.",
    responsibilities: [
      "Quality-check finished pieces against the order",
      "Tissue-wrap, box and label",
      "Book courier pickups and update tracking",
    ],
    looking: [
      "Careful and methodical",
      "Available 2–3 days a week",
      "Based within reach of our studio",
    ],
    pay: "₹700 per day",
  },
  {
    slug: "content-photography",
    title: "Content & Photography",
    type: "Freelance",
    location: "Remote or in person",
    summary:
      "Shoot and edit product photography and short process films. We have plenty of craft and very little footage — that's the gap.",
    responsibilities: [
      "Product photography for the shop",
      "Short vertical process clips for Instagram",
      "Basic editing and colour consistency",
    ],
    looking: [
      "A portfolio of product or craft work",
      "Own camera or a very good phone",
      "An eye for natural light",
    ],
    pay: "Per project, discussed up front",
  },
];

/** Workshops people can book. */
export const workshops: Workshop[] = [
  {
    slug: "first-flower",
    title: "Your First Crochet Flower",
    level: "Absolute beginner",
    format: "Online, live",
    duration: "2 hours, one session",
    price: 799,
    compareAtPrice: 1199,
    summary:
      "Never held a hook? Start here. By the end of one evening you'll have made a rose you can actually keep.",
    includes: [
      "Live 2-hour session, max 8 people",
      "Starter kit posted to you — hook, yarn, needle",
      "Printed pattern card",
      "Recording to keep",
    ],
    outcome: "You'll finish with one complete crochet rose on a stem.",
  },
  {
    slug: "bouquet-masterclass",
    title: "Bouquet Masterclass",
    level: "Improver",
    format: "Online, live",
    duration: "6 hours over 3 sessions",
    price: 2499,
    summary:
      "The full bouquet: five flower types, wired stems, the cone wrap and how to arrange it so it doesn't look crowded.",
    includes: [
      "Three live 2-hour sessions",
      "Full materials kit for one bouquet",
      "All five patterns",
      "Recordings and a private group chat",
    ],
    outcome: "You'll finish with a complete wrapped bouquet of your own.",
  },
  {
    slug: "accessories-weekend",
    title: "Hair Accessories Weekend",
    level: "Beginner",
    format: "Online, self-paced",
    duration: "About 4 hours, at your own pace",
    price: 1099,
    summary:
      "Sunflower clips, daisy pins and a flower scrunchie — the puff-stitch techniques that make petals sit up properly.",
    includes: [
      "Eight pre-recorded lessons",
      "Materials kit with clips and findings",
      "Lifetime access",
      "Email support from us",
    ],
    outcome: "You'll finish with three wearable pieces.",
  },
  {
    slug: "studio-day",
    title: "A Day in the Studio",
    level: "Beginner",
    format: "In person",
    duration: "One full day",
    price: 3499,
    summary:
      "Spend a day with us. We'll cover whatever you want to learn, and you'll see how the whole operation actually runs.",
    includes: [
      "Full day, one-to-one or a pair",
      "All materials",
      "Lunch",
      "Take home everything you make",
    ],
    outcome: "You'll leave with real fluency and a few finished pieces.",
  },
];

export const roleBySlug = new Map(workRoles.map((role) => [role.slug, role]));
export const workshopBySlug = new Map(workshops.map((workshop) => [workshop.slug, workshop]));

/** Options offered in the application form, per track. */
export function applicationOptions(track: "work" | "learn") {
  return track === "work"
    ? workRoles.map((role) => ({ value: role.slug, label: role.title }))
    : workshops.map((workshop) => ({ value: workshop.slug, label: workshop.title }));
}
