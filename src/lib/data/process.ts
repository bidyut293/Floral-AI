import type { ProcessVideo } from "@/types/catalog";

/**
 * The "How We Make" walkthrough.
 *
 * `src` is null until real footage is added. Drop MP4/WebM files into
 * `public/media/` and set the path here — until then each step renders an
 * animated illustration of the stitch instead of a dead video player.
 */
export const processSteps: ProcessVideo[] = [
  {
    slug: "choosing-yarn",
    step: 1,
    title: "Choosing the yarn",
    description:
      "Every piece starts with a yarn decision, and it's less romantic than it sounds — it's mostly about weight and twist. Tightly-twisted acrylic holds a petal's curve; loosely-spun cotton drapes but won't stand up. Flowers get acrylic. Table mats and scarves get cotton or a wool blend. We buy in small dye lots and keep offcuts, because a bouquet made from two different lots of 'the same' red is visibly two different reds.",
    src: null,
    posterArt: { kind: "granny-square", palette: ["#c92a43", "#eeb02f", "#4e7540", "#f3e8d7"] },
    durationLabel: "2:14",
  },
  {
    slug: "the-magic-ring",
    step: 2,
    title: "The magic ring",
    description:
      "Almost everything round we make begins the same way: a loop of yarn with the first round of stitches worked directly into it, then pulled tight so there's no hole left in the centre. It's the difference between a flower with a clean middle and one with a gap you can see through. Getting the tension right takes most beginners a few weeks.",
    src: null,
    posterArt: { kind: "doily", palette: ["#f3e8d7", "#d6bd9c", "#2f4a2a", "#faf4e9"] },
    durationLabel: "1:48",
  },
  {
    slug: "coiling-a-rose",
    step: 3,
    title: "Coiling a rose",
    description:
      "A rose isn't made petal by petal. It's a single long strip — a chain with increasingly tall stitches worked along one edge so the strip naturally curls — which is then wound around itself from one end and stitched down at the base. The taller stitches end up on the outside, which is exactly how a real rose opens. One rose takes about forty minutes.",
    src: null,
    posterArt: { kind: "rose-single", palette: ["#c92a43", "#8a152a", "#4e7540", "#faf4e9"] },
    durationLabel: "4:32",
  },
  {
    slug: "leaves-and-stems",
    step: 4,
    title: "Leaves and stems",
    description:
      "Floral wire is cut to length, folded at the tip so nothing sharp can work its way through, then wrapped tightly in green yarn from top to bottom. Leaves are crocheted flat with a chain spine and sewn on as we wrap. Wrapped stems are what make a bouquet bend and hold its shape instead of flopping.",
    src: null,
    posterArt: { kind: "leafy-sprig", palette: ["#74995f", "#4e7540", "#a3bf95", "#faf4e9"] },
    durationLabel: "3:05",
  },
  {
    slug: "blocking",
    step: 5,
    title: "Blocking and shaping",
    description:
      "Finished pieces are pinned out damp on a foam board and left to dry. This is the step people skip and it's the one that matters most — blocking is what turns a slightly wobbly, curling-at-the-edges doily into something flat, even and symmetrical. Large table mats sit pinned overnight.",
    src: null,
    posterArt: { kind: "stripes", palette: ["#91633f", "#faf4e9", "#b3835c", "#f3e8d7"] },
    durationLabel: "2:40",
  },
  {
    slug: "wrapping",
    step: 6,
    title: "Wrapping and finishing",
    description:
      "The cone wrap is crocheted flat, shaped around the gathered stems while still on the hook, then closed with a row of slip stitches and tied. Ends are woven in — never knotted — so nothing can unravel. Then it's checked over, tagged, and boxed with a free rosebud keychain.",
    src: null,
    posterArt: { kind: "rose-bouquet", palette: ["#c92a43", "#8a152a", "#4e7540", "#faf4e9"] },
    durationLabel: "3:21",
  },
];

export const processBySlug = new Map(processSteps.map((step) => [step.slug, step]));

/** Short pitch used on the home page and the About story. */
export const craftPillars = [
  {
    title: "One pair of hands",
    body: "Every piece on this site is made by the same person, start to finish. Nothing is outsourced and nothing is machine-made — which is also why lead times are honest rather than instant.",
  },
  {
    title: "Materials that last",
    body: "Colourfast yarn, nickel-free findings and proper floral wire. A crochet bouquet should still look right in a decade; cheap yarn pills and fades within a year.",
  },
  {
    title: "Made to order",
    body: "We hold very little stock. You pick the colours, we make it, and it ships in days rather than sitting in a warehouse for months.",
  },
  {
    title: "Wrapped to gift",
    body: "Everything arrives boxed and tissue-wrapped with a handwritten note if you'd like one. No extra charge — it's how we'd want to receive it.",
  },
] as const;
