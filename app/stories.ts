type Story = {
  label: string;
  title: string;
  theme: "ink" | "yellow" | "paper";
  lead?: string;
  subtitle?: string;
  detail?: string;
  stats?: [string, string][];
  chart?: boolean;
  big?: boolean;
};

export const stories: Story[] = [
  { label: "your year with us", title: "2026", subtitle: "flossk wrapped", detail: "pull up a chair. we’ve got a whole year to catch up on, including one hardware incident that got a little too toasty.", theme: "yellow", big: true },
  { label: "hello", lead: "glad you’re here", title: "hey, you.", detail: "maybe we saw you at a workshop. maybe you only know us from your feed. either way, come see what a year at FLOSSK looked like.", theme: "yellow" },
  { label: "your year in activities", lead: "our calendar ended up with", title: "39", subtitle: "activities.", detail: "there’s always room for one more workshop. apparently, we took that personally.", theme: "ink", big: true },
  { label: "who showed up", lead: "every time someone came along, it counted", title: "1,400+", subtitle: "attendances across our events.", detail: "if you came back for another one, you counted twice. we like seeing familiar faces.", theme: "paper", big: true },
  { label: "your year, month by month", lead: "when did it get busy?", title: "october, take a bow.", detail: "440 attendances in one month. if October felt busy, there’s your receipt.", chart: true, theme: "ink" },
  { label: "sfk 2026", lead: "1 to 4 october · software freedom kosova", title: "remember SFK?", stats: [["400", "attendees"], ["21", "speakers"], ["27", "volunteers"], ["4", "days"]], detail: "if you came for the talks and stayed for the hallway conversations, we get it.", theme: "ink" },
  { label: "how far we went", title: "we took it on the road.", stats: [["75", "speakers and trainers"], ["4", "cities and towns"], ["8", "meetings with institutions"]], detail: "maybe we were in your town. if we missed you, there’s always next year.", theme: "paper" },
  { label: "Kompjutera për Krejt", lead: "old computers. new owners.", title: "32", subtitle: "computers found a new home.", detail: "12 laptops went to students in Suharekë. The Ismail Qemali school in Kamenicë received 20 computers for students to use.", theme: "yellow", big: true },
  { label: "what we built", lead: "the FLOSSK community took on", title: "9", subtitle: "products in 2026.", detail: "six built, three still in the works. there’s OpenCatalog, Prishtina GreenAtlas, SpinDown Games, Glitchy, and more.", theme: "ink", big: true },
  { label: "the hardware incident", lead: "a moment of silence for…", title: "2", subtitle: "Raspberry Pis burned.", detail: "wrong kind of raspberry pi for a bake-off.", theme: "yellow", big: true },
  { label: "your place in 2026", lead: "at Prishtina Hackerspace, about", title: "2,000", subtitle: "people came through the door.", detail: "if that included you, thanks for making the space feel lived in.", theme: "ink", big: true },
  { label: "the money", title: "here’s what came in.", stats: [["€86.8K", "came in during 2026"], ["€81.2K", "went out"]], detail: "that’s FLOSSK and its projects, as of December 2026. here’s what the spending covered.", theme: "yellow" },
  { label: "where it went", title: "where the €81.2K went", stats: [["40%", "activities and events"], ["38%", "salaries and fees"], ["22%", "operations, rent and utilities"]], detail: "that’s the events, the people who make them happen, and the lights we need to keep on.", theme: "paper" },
  { label: "your year on instagram", lead: "meanwhile, on our feed…", title: "1.15M", subtitle: "Instagram views.", detail: "3 October was our busiest day, with 76,688 views. October really wanted a second slide.", theme: "yellow", big: true },
  { label: "you came to look", title: "some of you stuck around.", stats: [["11,415", "profile visits"], ["894", "new follows"]], detail: "56 new follows came in on 3 October alone. if that was you, hey, welcome in.", theme: "ink" },
  { label: "see you in 2027", lead: "before you go", title: "thanks for being here.", detail: "for the questions, the projects, and the people you made room for. we’d love to see you again in 2027.", theme: "yellow" },
  { label: "psst, you", lead: "okay, one last thing", title: "want a sneak peek?", detail: "we’ve got a few dates for 2027. leave them wrapped if you’d rather be surprised.", theme: "ink" },
  { label: "31 january", lead: "first stop: Brussels", title: "31 jan.", detail: "going to FOSDEM 2027? come find the FLOSSK stand and say hi.", theme: "yellow" },
  { label: "february", lead: "look up", title: "february.", detail: "the second FPV drone race. bring a drone, or bring someone to cheer with.", theme: "ink" },
  { label: "may to august", lead: "got a project you keep putting off?", title: "may to august.", detail: "bring that idea to Hackers in Residence. maybe this is the year it makes it out of your notes app.", theme: "paper" },
  { label: "the big one", lead: "tell the group chat", title: "4 to 5 june.", detail: "SFK 2027. come for a talk, stay for whatever conversation starts after it.", theme: "ink" },
  { label: "save the dates", lead: "before you close this tab", title: "save the dates.", detail: "future you will be glad it’s in the calendar. see you in 2027.", theme: "ink" },
];
