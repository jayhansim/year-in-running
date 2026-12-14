/* =========================================================================
   2026 · YEAR IN RUNNING — CONTENT
   Everything you see on the slides comes from this file.
   ⚠  All numbers below are PLACEHOLDERS — replace with your real data.
   ========================================================================= */

window.YIR = {
  year: 2026,
  runner: { name: "JayHan", firstName: "Junhan", handle: "@jayhan" },

  /* Slide 2 — high-level summary */
  summary: {
    distanceKm: 3214.5,    // total km, from Strava (= sum of monthly)
    trainingLoad: 37891,   // COROS total training load
    races: 9,
    podiums: 3,
    // secondary line (optional)
    runs: 248,
    hours: 201,
  },

  /* Slide 3 — monthly km (12 entries). From Strava: every Run in 2026 (319 runs, to Dec 9).
     partial: true marks a month still in progress: an asterisk on its label and a "* As of" footnote (monthlyAsOf). */
  monthlyAsOf: "14 Dec 2026",
  monthly: [
    { m: "Jan", km: 365.6 }, { m: "Feb", km: 214.5 }, { m: "Mar", km: 219.7 },
    { m: "Apr", km: 280.0 }, { m: "May", km: 335.0 }, { m: "Jun", km: 318.4 },
    { m: "Jul", km: 259.4 }, { m: "Aug", km: 349.5 }, { m: "Sep", km: 231.5 },
    { m: "Oct", km: 256.7 }, { m: "Nov", km: 295.6 }, { m: "Dec", km: 88.6, partial: true },
  ],

  /* Slide 4 — PRs. source feeds the "Source:" badge, grouped in this order */
  prs: [
    { distance: "1K",       time: "3:30",    date: "May 2026", where: "Track session",      source: "COROS" },
    { distance: "5K",       time: "19:32",   date: "May 2026", where: "Road TT",            source: "COROS" },
    { distance: "10K",      time: "40:56",   date: "Nov 2026", where: "YAPEIM RUN",         source: "Race results" },
    { distance: "Half",     time: "1:29:55", date: "Mar 2026", where: "SPD Shanghai Half",  source: "Race results" },
    { distance: "Marathon", time: "3:14:14", date: "Dec 2026", where: "Shanghai Marathon",  source: "Race results" },
  ],

  /* Slide 5 — races, Jan → Dec.
     result: "" | "podium" | "pacer" | "pr", or an array for several (["podium", "pr"]).
     short: true marks a short course: an asterisk after the distance and a footnote. */
  races: [
    { date: "Feb 08", name: "MAIWP Run",          distance: "21.1K", time: "1:27:01", result: "podium", short: true },
    { date: "Feb 22", name: "Osaka Marathon",     distance: "42.2K", time: "3:18:56", result: "" },
    { date: "Mar 15", name: "SPD Shanghai Half",  distance: "21.1K", time: "1:29:55", result: "pr" },
    { date: "Aug 23", name: "Merdeka Run",        distance: "21.1K", time: "1:28:07", result: "podium", short: true },
    { date: "Oct 04", name: "KLSCM",              distance: "42.2K", time: "3:29:16", result: "" },
    { date: "Nov 01", name: "Garmin Run",         distance: "21.1K", time: "1:35:35", result: "" },
    { date: "Nov 15", name: "KLHalf",             distance: "21.1K", time: "1:34:43", result: "" },
    { date: "Nov 28", name: "YAPEIM Run",         distance: "10K",   time: "40:56",   result: ["podium", "pr"] },
    { date: "Dec 06", name: "Shanghai Marathon",  distance: "42.2K", time: "3:14:14", result: "pr" },
  ],

  /* Slide 6 — race highlights (one slide each). photo: path under /photos or "" */
  highlights: [
    {
      race: "MAIWP Run", date: "Feb 8, 2026",
      photo: "photos/highlights/maiwp.jpg",
      tagline: "First podium.",
      stats: [
        { label: "Finish", value: "1:27:01" },
        { label: "Placing", value: "4th" },
        { label: "Distance", value: "21.1K*" },
      ],
    },
    {
      race: "Osaka Marathon", date: "Feb 22, 2026",
      photo: "photos/highlights/osaka-marathon.jpg",
      tagline: "First sub-3:20.",
      stats: [
        { label: "Finish", value: "3:18:56" },
        { label: "Avg pace", value: "4:43/km" },
        { label: "Distance", value: "42.2K" },
      ],
    },
    {
      race: "SPD Shanghai Half", date: "Mar 15, 2026",
      photo: "photos/highlights/shanghai-half.jpg",
      tagline: "First sub-1:30.",
      stats: [
        { label: "Finish", value: "1:29:55" },
        { label: "Avg pace", value: "4:16/km" },
        { label: "Distance", value: "21.1K" },
      ],
    },
    {
      race: "Merdeka Run", date: "Aug 23, 2026",
      photo: "photos/highlights/merdeka.jpg",
      tagline: "Second podium. Arguably first local sub-1:30.",
      stats: [
        { label: "Finish", value: "1:28:07" },
        { label: "Placing", value: "Podium" },
        { label: "Distance", value: "21.1K*" },
      ],
    },
    {
      race: "KLSCM", date: "Oct 4, 2026",
      photo: "photos/highlights/klscm.jpg",
      tagline: "Local PB.",
      stats: [
        { label: "Finish", value: "3:29:16" },
        { label: "Avg pace", value: "4:58/km" },
        { label: "Distance", value: "42.2K" },
      ],
    },
    {
      race: "Shanghai Marathon", date: "Dec 6, 2026",
      photo: "photos/highlights/shanghai-marathon.jpg",
      tagline: "First sub-3:15.",
      stats: [
        { label: "Finish", value: "3:14:14" },
        { label: "Avg pace", value: "4:36/km" },
        { label: "Distance", value: "42.2K" },
      ],
    },
  ],

  /* Slide 7 — pacing. The first entry with a photo is shown beside the cards (right on web, top on reel/post). */
  pacer: [
    { race: "Selangor HM",                distance: "10K",   target: "50:00",   pace: "5:00", date: "Jun 2026", photo: "photos/pacer/pacer.jpg" },
    { race: "Ultron HM @ Putrajaya",      distance: "21.1K", target: "1:45:00", pace: "5:00", date: "Jul 2026" },
    { race: "Ultron HM @ Shah Alam City", distance: "21.1K", target: "2:00:00", pace: "5:40", date: "Aug 2026" },
  ],

  /* Slide 8 — shoe rotation (top shoes by distance).
     yearKm is the year's total, used for the fun fact under the list.
     photo: square thumbnail beside the name (missing file → plain placeholder). */
  shoes: {
    yearKm: 3214.5,
    list: [
      { name: "ASICS Megablast",    km: 388.4, photo: "photos/shoes/asics-megablast.png" },
      { name: "Li-Ning RH9P",       km: 361.2, photo: "photos/shoes/lining-rh9p.png" },
      { name: "Bmai JT Fly",        km: 272.8, photo: "photos/shoes/bmai-jt-fly.png" },
      { name: "Anta Zone 2",        km: 231.0, photo: "photos/shoes/anta-zone-2.png" },
      { name: "Adidas EVO SL",      km: 209.9, photo: "photos/shoes/adidas-evo-sl.png" },
      { name: "ASICS Novablast 5",  km: 194.5, photo: "photos/shoes/asics-novablast-5.png" },
      { name: "361 Mega3 Pro",      km: 170.3, photo: "photos/shoes/361-mega3-pro.png" },
      { name: "Li-Ning Feidian 6E", km: 167.4, photo: "photos/shoes/lining-feidian-6e.png" },
      { name: "Dynafish Xiaonian",  km: 142.9, photo: "photos/shoes/dynafish-xiaonian.png" },
      { name: "ASICS Superblast 2", km: 130.3, photo: "photos/shoes/asics-superblast-2.png" },
    ],
  },

  /* Slide 9 — shoe brands. Top entries of `list` are shown (show), share is km / totalKm.
     cn: true marks Chinese brands (blue in the immersive version's brand lap).
     totalKm and pairs/brands totals cover every shoe logged, not only the ones shown. */
  brands: {
    show: 10,
    fact: "Chinese brands made up 56% of total mileage, a jump from 29% in 2025.",
    totalKm: 3157.1,
    pairs: 27,
    list: [
      { name: "ASICS",       pairs: 5, km: 806.9 },
      { name: "Li-Ning",     pairs: 3, km: 581.5, cn: true },
      { name: "Bmai",        pairs: 4, km: 418.7, cn: true },
      { name: "Adidas",      pairs: 5, km: 417.2 },
      { name: "Anta",        pairs: 1, km: 231.0, cn: true },
      { name: "361",         pairs: 1, km: 170.3, cn: true },
      { name: "Qiaodan",     pairs: 2, km: 150.0, cn: true },
      { name: "Dynafish",    pairs: 1, km: 142.9, cn: true },
      { name: "PUMA",        pairs: 1, km: 112.5 },
      { name: "Xtep",        pairs: 2, km: 68.1, cn: true },
      { name: "New Balance", pairs: 1, km: 48.0 },
      { name: "Nike",        pairs: 1, km: 10.0 },
    ],
  },

  /* Slide 10 — medals. photo: path under /photos (missing file → numbered placeholder) */
  medals: [
    { name: "MAIWP Run",         photo: "photos/medals/maiwp.png" },
    { name: "Osaka Marathon",    photo: "photos/medals/osaka-marathon.png" },
    { name: "SPD Shanghai Half", photo: "photos/medals/shanghai-half.png" },
    { name: "Merdeka Run",       photo: "photos/medals/merdeka.png" },
    { name: "KLSCM",             photo: "photos/medals/klscm.png" },
    { name: "Garmin Run",        photo: "photos/medals/garmin-run.png" },
    { name: "KLHalf",            photo: "photos/medals/klhalf.png" },
    { name: "YAPEIM Run",        photo: "photos/medals/yapeim.png" },
    { name: "Shanghai Marathon", photo: "photos/medals/shanghai-marathon.png" },
  ],

  /* Slide 11 — thanks */
  thanks: {
    title: ["A year of", "*grit* and", "*gratitude*."],   // one entry per line; *word* = orange accent
    message: "Thanks to my friends that supported me along the way! And many thanks to Wind Runners, couldn't have done it without y'all! Let's go!",
    friends: [],   // optional chips; the repo is public, so names are left out
    signoff: "",   // optional closing line
    photo: "photos/thankyou/wind-runners.jpg",   // group photo along the bottom
  },
};
