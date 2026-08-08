export interface WatchVideo {
  /** YouTube video ID. */
  id: string;
  title: string;
  /** Channel name — always displayed. These are other people's videos. */
  channel: string;
  channelUrl: string;
  /** Which part of the journey this illustrates. */
  chapter: "make" | "pack" | "learn";
  /** Our one-line note on why it's here. */
  note: string;
}

/**
 * Curated crochet videos from other makers on YouTube.
 *
 * These are NOT our footage. Every card shows the channel name and links back
 * to the creator, and the page says plainly that they're other people's
 * videos — presenting someone else's work as our own would be dishonest, and
 * these are here because they show the craft well.
 *
 * All IDs were checked against YouTube's oEmbed endpoint when added. If one
 * goes private the card degrades to a link rather than a broken player.
 */
export const watchVideos: WatchVideo[] = [
  {
    id: "wjvJ5w9dsrw",
    title: "How to crochet a rose (beginner tutorial, NO-SEW!)",
    channel: "Ally Newbry",
    channelUrl: "https://www.youtube.com/@allynewbry",
    chapter: "make",
    note: "The single-strip coiling method — this is essentially how our roses are built.",
  },
  {
    id: "IOA4IS_clis",
    title: "Crochet Rose — easy & realistic step by step tutorial",
    channel: "golgoonak crochet",
    channelUrl: "https://www.youtube.com/@golgoonakcrochet",
    chapter: "make",
    note: "Slower and closer up, if you want to see every stitch land.",
  },
  {
    id: "Kzap3VoeJ0k",
    title: "Easy crochet rose bouquet tutorial for beginners",
    channel: "Crochet My Hobby",
    channelUrl: "https://www.youtube.com/@crocheet",
    chapter: "make",
    note: "Shows the step people find hardest: turning loose stems into a bouquet.",
  },
  {
    id: "WSTg69XIjs4",
    title: "How to crochet an easy rose — beginner friendly",
    channel: "Sahar Elkady",
    channelUrl: "https://www.youtube.com/@Saharcrochet",
    chapter: "learn",
    note: "A good first project if you've never held a hook.",
  },
  {
    id: "zAZpkcHN4Og",
    title: "How to crochet a mini rose for beginners — 5 minutes",
    channel: "ElyseCrochets",
    channelUrl: "https://www.youtube.com/@elysecrochets",
    chapter: "learn",
    note: "Five minutes, one small rose. The quickest way to see if you enjoy it.",
  },
  {
    id: "jZBBnqFYCxA",
    title: "Packing orders for my crochet business — behind the scenes",
    channel: "Crochet Vision",
    channelUrl: "https://www.youtube.com/@crochetvision",
    chapter: "pack",
    note: "What happens after you press order: checking, wrapping, labelling, posting.",
  },
  {
    id: "b73B13jMTwo",
    title: "Packaging orders for my small business — behind the scenes",
    channel: "Crochet Vision",
    channelUrl: "https://www.youtube.com/@crochetvision",
    chapter: "pack",
    note: "A closer look at how a handmade piece is protected in transit.",
  },
  {
    id: "rJmz6qAMsIs",
    title: "How I package my orders — small crochet business studio vlog",
    channel: "Chloe Yuen",
    channelUrl: "https://www.youtube.com/@chloeeyuen",
    chapter: "pack",
    note: "The tissue-and-box routine, which is close to how yours arrives.",
  },
  {
    id: "pQIQ5Dve21k",
    title: "Crochet business vlog — making and packing orders, market prep",
    channel: "GG Creates",
    channelUrl: "https://www.youtube.com/@ggcreatesshop",
    chapter: "pack",
    note: "A full week in a small crochet business, start to finish.",
  },
];

export const watchChapters = [
  {
    id: "make" as const,
    label: "Making it",
    description: "How a rose actually gets built, stitch by stitch.",
  },
  {
    id: "pack" as const,
    label: "Packing & delivery",
    description: "What happens between you ordering and the parcel arriving.",
  },
  {
    id: "learn" as const,
    label: "Learn it yourself",
    description: "Short beginner projects, if you'd rather make one than buy one.",
  },
];

export function videosByChapter(chapter: WatchVideo["chapter"]): WatchVideo[] {
  return watchVideos.filter((video) => video.chapter === chapter);
}
