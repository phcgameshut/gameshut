// Only One: shared game logic (browser UI + trusted scoring API route).

// ---------------------------------------------------------------------------
// PACK DEFINITIONS
// ---------------------------------------------------------------------------
export interface Pack { id: string; label: string; emoji: string; description: string }

export const PACKS: Pack[] = [
  { id: "general",  emoji: "🌍", label: "General Knowledge", description: "Any category — days, planets, geography, science, pop culture" },
  { id: "finance",  emoji: "💹", label: "Finance & Business",  description: "Markets, banking, economics, corporate — for professionals" },
];

// ---------------------------------------------------------------------------
// CATEGORIES
// Each entry: [name, answers, packId]
// ---------------------------------------------------------------------------
type CatEntry = [string, string, string]; // [name, answers, pack]

// ── General Knowledge — Tier 1 (universal) ─────────────────────────────────
const GK1: CatEntry[] = [
  ["Colors of the rainbow",        "red,orange,yellow,green,blue,indigo,violet",                             "general"],
  ["Vowels",                        "a,e,i,o,u",                                                              "general"],
  ["Cardinal directions",           "north,south,east,west",                                                  "general"],
  ["Seasons of the year",           "spring,summer,autumn|fall,winter",                                       "general"],
  ["Days of the week",              "monday,tuesday,wednesday,thursday,friday,saturday,sunday",                "general"],
  ["Months of the year",            "january,february,march,april,may,june,july,august,september,october,november,december", "general"],
  ["Primary colors of paint",       "red,blue,yellow",                                                        "general"],
  ["Colors of a traffic light",     "red,amber|yellow,green",                                                 "general"],
  ["Weekend days",                  "saturday,sunday",                                                        "general"],
  ["Medals at the Olympics",        "gold,silver,bronze",                                                     "general"],
  ["Simple tenses",                 "past,present,future",                                                    "general"],
  ["Suits in a deck of cards",      "hearts,diamonds,clubs,spades",                                           "general"],
  ["The five senses",               "sight,hearing,smell,taste,touch",                                        "general"],
  ["States of matter",              "solid,liquid,gas,plasma",                                                "general"],
  ["Blood groups",                  "a,b,ab,o",                                                               "general"],
  ["Chess pieces",                  "king,queen,rook,bishop,knight,pawn",                                     "general"],
  ["Primary colors of light",       "red,green,blue",                                                         "general"],
  ["Days of the week starting with T", "tuesday,thursday",                                                    "general"],
  ["Months starting with J",        "january,june,july",                                                      "general"],
  ["Months ending in -ber",         "september,october,november,december",                                    "general"],
];

// ── General Knowledge — Tier 2 ──────────────────────────────────────────────
const GK2: CatEntry[] = [
  ["Planets of the solar system",   "mercury,venus,earth,mars,jupiter,saturn,uranus,neptune",                 "general"],
  ["Oceans of the world",           "atlantic|atlantic ocean,pacific|pacific ocean,indian|indian ocean,arctic|arctic ocean,southern|southern ocean", "general"],
  ["Continents",                    "africa,antarctica,asia,europe,north america,south america,australia|oceania", "general"],
  ["Prime numbers under 20",        "2,3,5,7,11,13,17,19",                                                   "general"],
  ["Zodiac signs",                  "aries,taurus,gemini,cancer,leo,virgo,libra,scorpio,sagittarius,capricorn,aquarius,pisces", "general"],
  ["Noble gases",                   "helium,neon,argon,krypton,xenon,radon",                                  "general"],
  ["Citrus fruits",                 "orange,lemon,lime,grapefruit,tangerine|mandarin,pomelo,clementine",      "general"],
  ["Big Six English football clubs","arsenal,chelsea,liverpool,manchester city,manchester united,tottenham|tottenham hotspur|spurs", "general"],
  ["Months with 31 days",           "january,march,may,july,august,october,december",                         "general"],
  ["Months with exactly 30 days",   "april,june,september,november",                                          "general"],
  ["Parts of speech",               "noun,verb,adjective,adverb,pronoun,preposition,conjunction,interjection","general"],
  ["Types of triangle by sides",    "equilateral,isosceles,scalene",                                          "general"],
  ["Types of triangle by angles",   "acute,right,obtuse",                                                     "general"],
  ["Four-sided shapes",             "square,rectangle,rhombus,parallelogram,trapezium|trapezoid,kite",        "general"],
  ["The Great Lakes",               "superior,michigan,huron,erie,ontario",                                   "general"],
  ["Letter names of musical notes", "a,b,c,d,e,f,g",                                                         "general"],
  ["Roman numeral symbols",         "i,v,x,l,c,d,m",                                                         "general"],
  ["Secondary colors of paint",     "orange,green,purple|violet",                                             "general"],
  ["The basic tastes",              "sweet,sour,salty|salt,bitter,umami",                                     "general"],
  ["Types of rock",                 "igneous,sedimentary,metamorphic",                                        "general"],
  ["Layers of the Earth",           "crust,mantle,outer core,inner core",                                     "general"],
  ["Classes of vertebrates",        "mammal|mammals,bird|birds,reptile|reptiles,amphibian|amphibians,fish|fishes", "general"],
  ["The Big Five of Africa",        "lion,leopard,elephant,rhinoceros|rhino,buffalo|cape buffalo",            "general"],
  ["Big cats of the genus Panthera","lion,tiger,leopard,jaguar,snow leopard",                                 "general"],
  ["Chambers of the heart",         "left atrium,right atrium,left ventricle,right ventricle",                "general"],
  ["Types of blood vessel",         "artery|arteries,vein|veins,capillary|capillaries",                      "general"],
  ["Even numbers from 1 to 10",     "2,4,6,8,10",                                                            "general"],
  ["Odd numbers under 10",          "1,3,5,7,9",                                                              "general"],
  ["Perfect squares under 50",      "1,4,9,16,25,36,49",                                                     "general"],
  ["Powers of 2 from 2 to 128",     "2,4,8,16,32,64,128",                                                    "general"],
  ["Popular car brands",            "toyota,honda,ford,chevrolet|chevy,bmw,mercedes benz|mercedes,audi,volkswagen|vw,nissan,hyundai,kia,tesla,lexus,mazda,peugeot,volvo,porsche,ferrari,lamborghini,jeep,suzuki,subaru", "general"],
  ["Branches of government",        "executive,legislature|legislative,judiciary|judicial",                   "general"],
  ["Great apes",                    "chimpanzee|chimp,bonobo,gorilla,orangutan",                              "general"],
  ["Layers of the atmosphere",      "troposphere,stratosphere,mesosphere,thermosphere,exosphere",             "general"],
  ["Intercardinal directions",      "north east|northeast,north west|northwest,south east|southeast,south west|southwest", "general"],
  ["Units of time shorter than a day","second|seconds,minute|minutes,hour|hours",                             "general"],
  ["Official languages of the United Nations","arabic,chinese,english,french,russian,spanish",               "general"],
  ["Prime numbers between 20 and 50","23,29,31,37,41,43,47",                                                  "general"],
  ["Multiples of 7 up to 50",       "7,14,21,28,35,42,49",                                                   "general"],
  ["Factors of 24",                 "1,2,3,4,6,8,12,24",                                                     "general"],
  ["Metric units of length",        "millimeter|millimetre|mm,centimeter|centimetre|cm,meter|metre|m,kilometer|kilometre|km", "general"],
];

// ── General Knowledge — Tier 3 (niche) ─────────────────────────────────────
const GK3: CatEntry[] = [
  ["Nigerian states starting with A",    "abia,adamawa,akwa ibom,anambra",                                   "general"],
  ["Nigerian states starting with B",    "bauchi,bayelsa,benue,borno",                                       "general"],
  ["Nigerian states starting with K",    "kaduna,kano,katsina,kebbi,kogi,kwara",                             "general"],
  ["Nigerian states starting with E",    "ebonyi,edo,ekiti,enugu",                                           "general"],
  ["Nigerian states starting with O",    "ogun,ondo,osun,oyo",                                               "general"],
  ["Nigerian states starting with N",    "nasarawa,niger",                                                   "general"],
  ["Nigerian states starting with C or D","cross river,delta",                                               "general"],
  ["Nigerian states starting with I or L","imo,lagos",                                                       "general"],
  ["Nigerian states starting with S or R","sokoto,rivers",                                                   "general"],
  ["Nigerian states starting with T, Y or Z","taraba,yobe,zamfara",                                         "general"],
  ["Countries starting with A",          "afghanistan,albania,algeria,andorra,angola,antigua and barbuda,argentina,armenia,australia,austria,azerbaijan", "general"],
  ["Countries starting with B",          "bahamas,bahrain,bangladesh,barbados,belarus,belgium,belize,benin,bhutan,bolivia,bosnia and herzegovina,botswana,brazil,brunei,bulgaria,burkina faso,burundi", "general"],
  ["Countries starting with C",          "cabo verde|cape verde,cambodia,cameroon,canada,central african republic,chad,chile,china,colombia,comoros,congo|republic of the congo,costa rica,cote d'ivoire|ivory coast,croatia,cuba,cyprus,czechia|czech republic", "general"],
  ["Countries starting with G",          "gabon,gambia,georgia,germany,ghana,greece,grenada,guatemala,guinea,guinea bissau,guyana", "general"],
  ["Countries starting with M",          "madagascar,malawi,malaysia,maldives,mali,malta,marshall islands,mauritania,mauritius,mexico,micronesia,moldova,monaco,mongolia,montenegro,morocco,mozambique,myanmar", "general"],
  ["Countries starting with S",          "saint kitts and nevis,saint lucia,saint vincent and the grenadines,samoa,san marino,sao tome and principe,saudi arabia,senegal,serbia,seychelles,sierra leone,singapore,slovakia,slovenia,solomon islands,somalia,south africa,south sudan,spain,sri lanka,sudan,suriname,sweden,switzerland,syria", "general"],
  ["West African countries",             "benin,burkina faso,cabo verde|cape verde,cote d'ivoire|ivory coast,gambia,ghana,guinea,guinea bissau,liberia,mali,mauritania,niger,nigeria,senegal,sierra leone,togo", "general"],
  ["Nigerian geopolitical zones",        "north central,north east,north west,south east,south south,south west", "general"],
  ["The three major Nigerian languages", "hausa,yoruba,igbo",                                                "general"],
  ["Branches of the Nigerian armed forces","army,navy,air force",                                            "general"],
  ["Mobile networks in Nigeria",         "mtn,airtel,glo|globacom,9mobile|etisalat",                        "general"],
  ["Members of the Beatles",             "john lennon|john,paul mccartney|paul,george harrison|george,ringo starr|ringo", "general"],
  ["The Seven Dwarfs",                   "doc,grumpy,happy,sleepy,bashful,sneezy,dopey",                    "general"],
  ["Hogwarts houses",                    "gryffindor,hufflepuff,ravenclaw,slytherin",                        "general"],
  ["Colors of the Olympic rings",        "blue,yellow,black,green,red",                                      "general"],
  ["Colors of the Nigerian flag",        "green,white",                                                      "general"],
  ["Colors of the Ghana flag",           "red,gold|yellow,green,black",                                      "general"],
  ["Colors of the Italian flag",         "green,white,red",                                                  "general"],
  ["Colors of the French flag",          "blue,white,red",                                                   "general"],
  ["Colors of the Jamaican flag",        "green,gold|yellow,black",                                          "general"],
  ["Colors of the US flag",              "red,white,blue",                                                   "general"],
  ["Colors of the Kenyan flag",          "black,red,green,white",                                            "general"],
  ["Colors of the South African flag",   "red,blue,green,yellow|gold,black,white",                          "general"],
  ["Colors of the German flag",          "black,red,gold|yellow",                                            "general"],
  ["Planets with rings",                 "jupiter,saturn,uranus,neptune",                                    "general"],
  ["Terrestrial (rocky) planets",        "mercury,venus,earth,mars",                                         "general"],
  ["Planets starting with M",            "mercury,mars",                                                     "general"],
  ["The first five Greek letters",       "alpha,beta,gamma,delta,epsilon",                                   "general"],
  ["NATO phonetic words for A to E",     "alfa|alpha,bravo,charlie,delta,echo",                              "general"],
];

// ── Finance & Business ──────────────────────────────────────────────────────
// Difficulty: F1 = any finance professional should know, F2 = solid knowledge,
// F3 = specific/technical. Within each tier shuffled, then concatenated F1→F2→F3.

const F1: CatEntry[] = [
  ["Major Nigerian commercial banks",
   "access bank|access,zenith bank|zenith,gtbank|guaranty trust bank|guaranty trust|gt bank,first bank|first bank of nigeria|fbn,uba|united bank for africa,fidelity bank|fidelity,sterling bank|sterling,union bank|union,wema bank|wema,stanbic ibtc|stanbic",
   "finance"],
  ["Types of financial market",
   "stock market|equity market,bond market|debt market,money market,forex market|foreign exchange market|fx market|currency market,derivatives market,commodities market|commodity market",
   "finance"],
  ["G7 countries",
   "canada,france,germany,italy,japan,united kingdom|uk|britain|great britain,united states|usa|united states of america|us",
   "finance"],
  ["BRICS countries",
   "brazil,russia,india,china,south africa",
   "finance"],
  ["Types of bank account",
   "savings account|savings,current account|current|checking account|checking,fixed deposit|fixed deposit account|term deposit|fd,domiciliary account|dom account|dom",
   "finance"],
  ["Types of financial statement",
   "income statement|profit and loss|p&l|pnl,balance sheet|statement of financial position|bs,cash flow statement|statement of cash flows|cfs,statement of changes in equity|soce",
   "finance"],
  ["Major international financial institutions",
   "world bank|world bank group|wb,international monetary fund|imf,world trade organization|wto,african development bank|afdb,bank for international settlements|bis,international finance corporation|ifc",
   "finance"],
  ["Types of tax",
   "income tax|pit|personal income tax,corporate tax|company income tax|cit,value added tax|vat,capital gains tax|cgt,withholding tax|wht,customs duty|import duty,excise duty",
   "finance"],
];

const F2: CatEntry[] = [
  ["Major global stock exchanges",
   "new york stock exchange|nyse,nasdaq,london stock exchange|lse,tokyo stock exchange|tse|jpx,shanghai stock exchange|sse,hong kong stock exchange|hkex,euronext,nigerian exchange group|ngx|nigerian stock exchange|nse",
   "finance"],
  ["Major global stock indices",
   "s&p 500|s and p 500|s&p500|sp500,dow jones|dow jones industrial average|djia,nasdaq composite|nasdaq 100,ftse 100|ftse|footsie,nikkei 225|nikkei,dax,cac 40|cac,ngx all share index|ngx asi|all share index|asi",
   "finance"],
  ["Types of financial instrument",
   "equity|stock|share,bond|fixed income,derivative,mutual fund|unit trust,exchange traded fund|etf,treasury bill|t-bill|tbill,commercial paper|cp",
   "finance"],
  ["Market structure types",
   "perfect competition,monopoly,oligopoly,monopolistic competition,monopsony,duopoly",
   "finance"],
  ["Types of economic system",
   "capitalism|market economy,socialism|socialist economy,mixed economy,command economy|planned economy,traditional economy",
   "finance"],
  ["Branches of economics",
   "microeconomics|micro,macroeconomics|macro,development economics|development economics,international economics,behavioural economics|behavioral economics,financial economics",
   "finance"],
  ["Big 4 accounting firms",
   "deloitte,pwc|pricewaterhousecoopers|pricewaterhouse coopers,ernst & young|ey|ernst and young,kpmg",
   "finance"],
  ["Types of business entity",
   "sole proprietorship|sole trader,partnership,limited liability company|llc|ltd,public limited company|plc,cooperative|co-operative,corporation",
   "finance"],
  ["Nigerian financial regulators",
   "central bank of nigeria|cbn,securities and exchange commission|sec,national insurance commission|naicom,national pension commission|pencom,federal inland revenue service|firs,financial reporting council|frc,nigeria deposit insurance corporation|ndic",
   "finance"],
  ["Bretton Woods institutions",
   "international monetary fund|imf,world bank|international bank for reconstruction and development|ibrd",
   "finance"],
  ["Types of insurance",
   "life insurance,health insurance|hmo,motor insurance|auto insurance,property insurance|home insurance,marine insurance,liability insurance,travel insurance",
   "finance"],
  ["OPEC founding members",
   "iran,iraq,kuwait,saudi arabia,venezuela",
   "finance"],
  ["West African currencies",
   "naira|nigerian naira|ngn,cedi|ghanaian cedi|ghs,franc|cfa franc|west african franc|xof,dalasi|gambian dalasi|gmd,leone|sierra leonean leone|sll,liberian dollar|lrd,escudo|cape verdean escudo|cve",
   "finance"],
  ["G20 member countries (selection)",
   "argentina,australia,brazil,canada,china,france,germany,india,indonesia,italy,japan,mexico,russia,saudi arabia,south africa,south korea,turkey|turkiye,united kingdom|uk,united states|usa|us,european union|eu",
   "finance"],
];

const F3: CatEntry[] = [
  ["Types of bond",
   "government bond|sovereign bond|gbond,corporate bond,municipal bond|muni,convertible bond,zero coupon bond|zero-coupon bond|zcb,eurobond|euro bond,sukuk|islamic bond",
   "finance"],
  ["Types of derivative",
   "futures|futures contract,options|options contract,swaps|swap,forward|forward contract,warrant",
   "finance"],
  ["Central banks by country",
   "central bank of nigeria|cbn,federal reserve|fed|federal reserve system,european central bank|ecb,bank of england|boe,bank of japan|boj,peoples bank of china|pboc,reserve bank of india|rbi,south african reserve bank|sarb",
   "finance"],
  ["Nigerian capital market terms",
   "initial public offering|ipo,rights issue,bonus issue|scrip issue,dividend,market capitalisation|market cap|mcap,earnings per share|eps,price to earnings ratio|p/e ratio|pe ratio|p/e",
   "finance"],
  ["Founders of major tech / finance companies",
   "elon musk|elon,jeff bezos|bezos,mark zuckerberg|zuckerberg,bill gates|gates,steve jobs|jobs,larry page|page,jack ma|ma,herbert wigwe|wigwe,tony elumelu|elumelu",
   "finance"],
  ["Types of risk in finance",
   "market risk|systematic risk,credit risk|default risk,liquidity risk,operational risk|ops risk,interest rate risk|irr,currency risk|exchange rate risk|fx risk,reputational risk",
   "finance"],
  ["Nigerian fintech companies",
   "flutterwave,paystack,interswitch,kuda|kuda bank,opay,moniepoint|teamapt,cowrywise,piggyvest,carbon|one finance",
   "finance"],
  ["IMF / World Bank programs for Africa",
   "extended fund facility|eff,poverty reduction and growth trust|prgt,international development association|ida,international finance corporation|ifc,multilateral investment guarantee agency|miga",
   "finance"],
  ["Types of pension scheme",
   "defined benefit|db|final salary scheme,defined contribution|dc|money purchase scheme,contributory pension scheme|cps,non-contributory pension scheme",
   "finance"],
  ["African stock exchanges",
   "nigerian exchange group|ngx,johannesburg stock exchange|jse,nairobi securities exchange|nse kenya|nse,ghana stock exchange|gse,casablanca stock exchange,egyptian exchange|egx,dar es salaam stock exchange|dse",
   "finance"],
  ["Monetary policy tools",
   "monetary policy rate|mpr|base rate,open market operations|omo,cash reserve ratio|crr,liquidity ratio|lr,quantitative easing|qe",
   "finance"],
];

// ---------------------------------------------------------------------------
// FLAT ARRAYS
// CATS: [name, answers]  — index is stable, used by scoring API
// All entries in GK then Finance, tiers preserved within each pack
// ---------------------------------------------------------------------------
export const CATS: [string, string][] = [
  ...GK1, ...GK2, ...GK3,
  ...F1,  ...F2,  ...F3,
].map(([name, answers]) => [name, answers]);

// Pack-indexed catalogue: packId → array of CATS indices
function buildPackIndex(): Record<string, number[]> {
  const all: CatEntry[] = [...GK1, ...GK2, ...GK3, ...F1, ...F2, ...F3];
  const idx: Record<string, number[]> = {};
  all.forEach(([, , pack], i) => {
    if (!idx[pack]) idx[pack] = [];
    idx[pack].push(i);
  });
  return idx;
}
export const PACK_INDEX = buildPackIndex();

// GK tier boundaries within the GK section (for tiered shuffle)
const GK1_END = GK1.length;
const GK2_END = GK1.length + GK2.length;
// Finance tier boundaries
const F1_END  = GK1.length + GK2.length + GK3.length + F1.length;
const F2_END  = F1_END + F2.length;

export const DUR    = 20000;
export const GRACE  = 2500;
export const ROUNDS = 10;

export type AnswerStatus = "none" | "invalid" | "unique" | "dup";
export interface RoundAnswer  { uid: string; name: string; text: string }
export interface RoundResult  {
  uid: string; name: string; text: string; canon: string;
  status: AnswerStatus; points: number; n: number;
}

// ---------------------------------------------------------------------------
// norm
// ---------------------------------------------------------------------------
export function norm(s: unknown): string {
  return String(s == null ? "" : s)
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[\u2018\u2019\u201a\u201b\u0060]/g, "\u0027")
    .replace(/[\u2013\u2014\u2012\-_]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/^the\s+/, "")
    .replace(/[^a-z0-9 \u0027]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/[.!?]+$/, "")
    .trim();
}

export function keyMap(cat: [string, string]): { map: Map<string, string>; main: string[] } {
  const m = new Map<string, string>(), main: string[] = [];
  cat[1].split(",").forEach(entry => {
    const parts = entry.split("|").map(norm).filter(Boolean);
    if (!parts.length) return;
    main.push(parts[0]);
    parts.forEach(p => m.set(p, parts[0]));
  });
  return { map: m, main };
}

export function scoreRound(cat: [string, string], answers: RoundAnswer[]): RoundResult[] {
  const km = keyMap(cat), counts = new Map<string, number>();
  const rows = answers.map(a => {
    const n = norm(a.text), canon = n ? km.map.get(n) : undefined;
    if (canon) counts.set(canon, (counts.get(canon) || 0) + 1);
    return { uid: a.uid, name: a.name, text: String(a.text == null ? "" : a.text).slice(0, 60), canon };
  });
  return rows.map(r => {
    let status: AnswerStatus, points = 0, n = 0;
    if (!norm(r.text)) status = "none";
    else if (!r.canon) status = "invalid";
    else { n = counts.get(r.canon) || 0; status = n === 1 ? "unique" : "dup"; if (n === 1) points = 1; }
    return { uid: r.uid, name: r.name, text: r.text, canon: r.canon || "", status, points, n };
  });
}

export function shuffle<T>(a: T[]): T[] {
  a = a.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// ---------------------------------------------------------------------------
// pickRoundOrder
// selectedPacks: array of pack ids the host chose.
// "general" = draw from entire GK pool (all tiers, easy→hard).
// Any other pack id = draw only from that pack's categories (easy→hard within pack).
// If multiple packs selected, merge their pools and preserve easy→hard within each.
// ---------------------------------------------------------------------------
export function pickRoundOrder(total: number = ROUNDS, selectedPacks: string[] = ["general"]): number[] {
  const useGeneral = selectedPacks.includes("general");

  if (useGeneral && selectedPacks.length === 1) {
    // Pure general knowledge — tiered easy→hard across all GK
    const n1 = Math.round(total * 0.3);
    const n3 = Math.round(total * 0.3);
    const n2 = total - n1 - n3;
    const pick = (start: number, end: number, n: number) =>
      shuffle(Array.from({ length: end - start }, (_, i) => start + i)).slice(0, Math.min(n, end - start));
    return [...pick(0, GK1_END, n1), ...pick(GK1_END, GK2_END, n2), ...pick(GK2_END, GK1_END + GK2.length + GK3.length, n3)];
  }

  if (!useGeneral) {
    // Finance-only (or any single non-general pack)
    // Preserve F1→F2→F3 ordering, draw proportionally
    const financeIndices = PACK_INDEX["finance"] ?? [];
    if (financeIndices.length === 0) return [];
    const f1Indices = financeIndices.filter(i => i < F1_END);
    const f2Indices = financeIndices.filter(i => i >= F1_END && i < F2_END);
    const f3Indices = financeIndices.filter(i => i >= F2_END);
    const n1 = Math.round(total * 0.3);
    const n3 = Math.round(total * 0.3);
    const n2 = total - n1 - n3;
    return [
      ...shuffle(f1Indices).slice(0, Math.min(n1, f1Indices.length)),
      ...shuffle(f2Indices).slice(0, Math.min(n2, f2Indices.length)),
      ...shuffle(f3Indices).slice(0, Math.min(n3, f3Indices.length)),
    ];
  }

  // Mixed: general + other packs — flatten all, shuffle
  const allIndices: number[] = [];
  selectedPacks.forEach(pid => {
    (PACK_INDEX[pid] ?? []).forEach(i => { if (!allIndices.includes(i)) allIndices.push(i); });
  });
  return shuffle(allIndices).slice(0, total);
}

// ---------------------------------------------------------------------------
// categoryPrompt — "Name one X" display text
// ---------------------------------------------------------------------------
const PROMPT_OVERRIDES: Record<string, string> = {
  // General Knowledge
  "Colors of the rainbow":               "Name one color of the rainbow",
  "Vowels":                              "Name one vowel",
  "Cardinal directions":                 "Name one cardinal direction",
  "Seasons of the year":                 "Name one season of the year",
  "Days of the week":                    "Name one day of the week",
  "Months of the year":                  "Name one month of the year",
  "Primary colors of paint":             "Name one primary color of paint",
  "Colors of a traffic light":           "Name one color of a traffic light",
  "Weekend days":                        "Name one day of the weekend",
  "Medals at the Olympics":              "Name one Olympic medal",
  "Simple tenses":                       "Name one simple tense",
  "Suits in a deck of cards":            "Name one suit in a deck of cards",
  "The five senses":                     "Name one of the five senses",
  "States of matter":                    "Name one state of matter",
  "Blood groups":                        "Name one blood group",
  "Chess pieces":                        "Name one chess piece",
  "Primary colors of light":             "Name one primary color of light",
  "Days of the week starting with T":    "Name a day of the week that starts with T",
  "Months starting with J":              "Name a month that starts with J",
  "Months ending in -ber":               "Name a month ending in -ber",
  "Planets of the solar system":         "Name one planet of the solar system",
  "Oceans of the world":                 "Name one ocean of the world",
  "Continents":                          "Name one continent",
  "Prime numbers under 20":              "Name one prime number under 20",
  "Zodiac signs":                        "Name one zodiac sign",
  "Noble gases":                         "Name one noble gas",
  "Citrus fruits":                       "Name one citrus fruit",
  "Big Six English football clubs":      "Name one of the Big Six English football clubs",
  "Months with 31 days":                 "Name a month with 31 days",
  "Months with exactly 30 days":         "Name a month with exactly 30 days",
  "Parts of speech":                     "Name one part of speech",
  "Types of triangle by sides":          "Name one type of triangle by its sides",
  "Types of triangle by angles":         "Name one type of triangle by its angles",
  "Four-sided shapes":                   "Name one four-sided shape",
  "The Great Lakes":                     "Name one of the Great Lakes",
  "Letter names of musical notes":       "Name one letter used for a musical note",
  "Roman numeral symbols":               "Name one Roman numeral symbol",
  "Secondary colors of paint":           "Name one secondary color of paint",
  "The basic tastes":                    "Name one of the basic tastes",
  "Types of rock":                       "Name one type of rock",
  "Layers of the Earth":                 "Name one layer of the Earth",
  "Classes of vertebrates":              "Name one class of vertebrates",
  "The Big Five of Africa":              "Name one of the Big Five of Africa",
  "Big cats of the genus Panthera":      "Name one big cat of the genus Panthera",
  "Chambers of the heart":               "Name one chamber of the heart",
  "Types of blood vessel":               "Name one type of blood vessel",
  "Even numbers from 1 to 10":           "Name one even number from 1 to 10",
  "Odd numbers under 10":                "Name one odd number under 10",
  "Perfect squares under 50":            "Name one perfect square under 50",
  "Powers of 2 from 2 to 128":           "Name one power of 2 between 2 and 128",
  "Popular car brands":                  "Name one popular car brand",
  "Branches of government":              "Name one branch of government",
  "Great apes":                          "Name one great ape",
  "Layers of the atmosphere":            "Name one layer of the atmosphere",
  "Intercardinal directions":            "Name one intercardinal direction",
  "Units of time shorter than a day":    "Name one unit of time shorter than a day",
  "Official languages of the United Nations": "Name one official language of the United Nations",
  "Prime numbers between 20 and 50":     "Name one prime number between 20 and 50",
  "Multiples of 7 up to 50":             "Name one multiple of 7 up to 50",
  "Factors of 24":                       "Name one factor of 24",
  "Metric units of length":              "Name one metric unit of length",
  "Nigerian states starting with A":     "Name one Nigerian state starting with A",
  "Nigerian states starting with B":     "Name one Nigerian state starting with B",
  "Nigerian states starting with K":     "Name one Nigerian state starting with K",
  "Nigerian states starting with E":     "Name one Nigerian state starting with E",
  "Nigerian states starting with O":     "Name one Nigerian state starting with O",
  "Nigerian states starting with N":     "Name one Nigerian state starting with N",
  "Nigerian states starting with C or D":"Name one Nigerian state starting with C or D",
  "Nigerian states starting with I or L":"Name one Nigerian state starting with I or L",
  "Nigerian states starting with S or R":"Name one Nigerian state starting with S or R",
  "Nigerian states starting with T, Y or Z": "Name one Nigerian state starting with T, Y, or Z",
  "Countries starting with A":           "Name one country starting with A",
  "Countries starting with B":           "Name one country starting with B",
  "Countries starting with C":           "Name one country starting with C",
  "Countries starting with G":           "Name one country starting with G",
  "Countries starting with M":           "Name one country starting with M",
  "Countries starting with S":           "Name one country starting with S",
  "West African countries":              "Name one West African country",
  "Nigerian geopolitical zones":         "Name one Nigerian geopolitical zone",
  "The three major Nigerian languages":  "Name one of the three major Nigerian languages",
  "Branches of the Nigerian armed forces": "Name one branch of the Nigerian armed forces",
  "Mobile networks in Nigeria":          "Name one mobile network in Nigeria",
  "Members of the Beatles":              "Name one member of the Beatles",
  "The Seven Dwarfs":                    "Name one of the Seven Dwarfs",
  "Hogwarts houses":                     "Name one Hogwarts house",
  "Colors of the Olympic rings":         "Name one color of the Olympic rings",
  "Colors of the Nigerian flag":         "Name one color of the Nigerian flag",
  "Colors of the Ghana flag":            "Name one color of the Ghana flag",
  "Colors of the Italian flag":          "Name one color of the Italian flag",
  "Colors of the French flag":           "Name one color of the French flag",
  "Colors of the Jamaican flag":         "Name one color of the Jamaican flag",
  "Colors of the US flag":               "Name one color of the US flag",
  "Colors of the Kenyan flag":           "Name one color of the Kenyan flag",
  "Colors of the South African flag":    "Name one color of the South African flag",
  "Colors of the German flag":           "Name one color of the German flag",
  "Planets with rings":                  "Name one planet with rings",
  "Terrestrial (rocky) planets":         "Name one terrestrial planet",
  "Planets starting with M":             "Name one planet starting with M",
  "The first five Greek letters":        "Name one of the first five Greek letters",
  "NATO phonetic words for A to E":      "Name one NATO phonetic word for the letters A to E",
  // Finance
  "Major Nigerian commercial banks":           "Name one major Nigerian commercial bank",
  "Types of financial market":                 "Name one type of financial market",
  "G7 countries":                              "Name one G7 country",
  "BRICS countries":                           "Name one BRICS country",
  "Types of bank account":                     "Name one type of bank account",
  "Types of financial statement":              "Name one type of financial statement",
  "Major international financial institutions":   "Name one major international financial institution",
  "Types of tax":                              "Name one type of tax",
  "Major global stock exchanges":              "Name one major global stock exchange",
  "Major global stock indices":                "Name one major global stock index",
  "Types of financial instrument":             "Name one type of financial instrument",
  "Market structure types":                    "Name one type of market structure",
  "Types of economic system":                  "Name one type of economic system",
  "Branches of economics":                     "Name one branch of economics",
  "Big 4 accounting firms":                    "Name one of the Big 4 accounting firms",
  "Types of business entity":                  "Name one type of business entity",
  "Nigerian financial regulators":             "Name one Nigerian financial regulator",
  "Bretton Woods institutions":                "Name one Bretton Woods institution",
  "Types of insurance":                        "Name one type of insurance",
  "OPEC founding members":                     "Name one OPEC founding member",
  "West African currencies":                   "Name one West African currency",
  "G20 member countries (selection)":          "Name one G20 member country",
  "Types of bond":                             "Name one type of bond",
  "Types of derivative":                       "Name one type of derivative",
  "Central banks by country":                  "Name one central bank",
  "Nigerian capital market terms":             "Name one Nigerian capital market term",
  "Founders of major tech / finance companies":"Name one founder of a major tech or finance company",
  "Types of risk in finance":                  "Name one type of financial risk",
  "Nigerian fintech companies":                "Name one Nigerian fintech company",
  "IMF / World Bank programs for Africa":      "Name one IMF or World Bank program for Africa",
  "Types of pension scheme":                   "Name one type of pension scheme",
  "African stock exchanges":                   "Name one African stock exchange",
  "Monetary policy tools":                     "Name one monetary policy tool",
};

export function categoryPrompt(catName: string): string {
  return PROMPT_OVERRIDES[catName] ?? `Name one: ${catName}`;
}
