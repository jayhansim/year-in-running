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
    distanceKm: 2026,      // total km
    trainingLoad: 48210,   // COROS total training load
    races: 12,
    podiums: 3,
    // secondary line (optional)
    runs: 248,
    hours: 201,
  },

  /* Slide 3 — monthly km (12 entries) */
  monthly: [
    { m: "Jan", km: 142 }, { m: "Feb", km: 158 }, { m: "Mar", km: 196 },
    { m: "Apr", km: 174 }, { m: "May", km: 188 }, { m: "Jun", km: 121 },
    { m: "Jul", km: 139 }, { m: "Aug", km: 205 }, { m: "Sep", km: 232 },
    { m: "Oct", km: 248 }, { m: "Nov", km: 171 }, { m: "Dec", km: 52 },
  ],

  /* Slide 4 — PRs. source feeds the "Source:" badge, grouped in this order */
  prs: [
    { distance: "1K",       time: "3:30",    date: "May 2026", where: "Track session",      source: "COROS" },
    { distance: "5K",       time: "19:32",   date: "May 2026", where: "Road TT",            source: "COROS" },
    { distance: "10K",      time: "40:56",   date: "Nov 2026", where: "YAPEIM RUN",         source: "Race results" },
    { distance: "Half",     time: "1:29:55", date: "Mar 2026", where: "SPH Shanghai Half",  source: "Race results" },
    { distance: "Marathon", time: "3:14:14", date: "Dec 2026", where: "Shanghai Marathon",  source: "Race results" },
  ],

  /* Slide 5 — races, Jan → Dec. result: "" | "podium" | "pacer" | "pr" */
  races: [
    { date: "Jan 18", name: "New Year Half",        distance: "21.1K", time: "1:38:22", result: "" },
    { date: "Feb 22", name: "Valentine 10K",        distance: "10K",   time: "42:50",   result: "podium" },
    { date: "Mar 14", name: "Spring Parkrun",       distance: "5K",    time: "19:48",   result: "pr" },
    { date: "Apr 12", name: "Trail Series #1",      distance: "15K",   time: "1:21:04", result: "" },
    { date: "May 03", name: "City 10K",             distance: "10K",   time: "41:12",   result: "pr" },
    { date: "Jun 07", name: "Midsummer Half",       distance: "21.1K", time: "2:00:00", result: "pacer" },
    { date: "Jul 19", name: "Night Run",            distance: "10K",   time: "44:01",   result: "podium" },
    { date: "Aug 23", name: "Harbour Half",         distance: "21.1K", time: "1:50:00", result: "pacer" },
    { date: "Sep 13", name: "Autumn Half",          distance: "21.1K", time: "1:31:05", result: "pr" },
    { date: "Oct 18", name: "City Marathon",        distance: "42.2K", time: "3:18:40", result: "pr" },
    { date: "Nov 15", name: "Charity 10K",          distance: "10K",   time: "50:00",   result: "pacer" },
    { date: "Dec 06", name: "Year-End Relay",       distance: "5K",    time: "20:10",   result: "podium" },
  ],

  /* Slide 6 — race highlights (one slide each). photo: path under /photos or "" */
  highlights: [
    {
      race: "City Marathon", date: "Oct 18, 2026",
      photo: "",            // e.g. "photos/highlights/marathon.jpg"
      tagline: "First sub-3:20.",
      stats: [
        { label: "Finish", value: "3:18:40" },
        { label: "Avg pace", value: "4:42/km" },
        { label: "Placing", value: "Top 8%" },
      ],
    },
    {
      race: "Autumn Half", date: "Sep 13, 2026",
      photo: "",
      tagline: "Negative split, all the way.",
      stats: [
        { label: "Finish", value: "1:31:05" },
        { label: "Avg pace", value: "4:19/km" },
        { label: "2nd half", value: "−42s" },
      ],
    },
  ],

  /* Slide 7 — pacing */
  pacer: [
    { race: "Midsummer Half", distance: "21.1K", target: "2:00:00", pace: "5:41", note: "Brought the 2-hour bus home" },
    { race: "Harbour Half",   distance: "21.1K", target: "1:50:00", pace: "5:13", note: "Hot day, steady flag" },
    { race: "Charity 10K",    distance: "10K",   target: "50:00",   pace: "5:00", note: "Lots of first-timers" },
  ],

  /* Slide 8 — medals. photo: path or "" for a placeholder */
  medals: [
    { name: "New Year Half", photo: "" },
    { name: "Valentine 10K", photo: "" },
    { name: "City 10K",      photo: "" },
    { name: "Midsummer Half", photo: "" },
    { name: "Night Run",     photo: "" },
    { name: "Autumn Half",   photo: "" },
    { name: "City Marathon", photo: "" },
    { name: "Year-End Relay", photo: "" },
  ],

  /* Slide 9 — thanks */
  thanks: {
    club: "Your Running Club",
    message: "Every early alarm was easier because of you.",
    friends: ["Friend A", "Friend B", "Friend C", "Friend D", "Friend E", "Friend F", "Friend G"],
    signoff: "May the pace be with you.",
  },
};
