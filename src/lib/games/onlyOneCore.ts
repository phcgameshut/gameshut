// Only One: shared game logic (used by the browser UI and the trusted scoring API route).

// ---------------------------------------------------------------------------
// CATEGORIES — ordered by difficulty tier so games always ramp up.
// Tier 1 = universal (everyone knows), Tier 2 = solid general knowledge,
// Tier 3 = specific / niche.
// Within each tier the runtime shuffles, so order within a tier doesn't matter.
// ---------------------------------------------------------------------------

const T1: [string, string][] = [
  ["Colors of the rainbow", "red,orange,yellow,green,blue,indigo,violet"],
  ["Vowels", "a,e,i,o,u"],
  ["Cardinal directions", "north,south,east,west"],
  ["Seasons of the year", "spring,summer,autumn|fall,winter"],
  ["Days of the week", "monday,tuesday,wednesday,thursday,friday,saturday,sunday"],
  ["Months of the year", "january,february,march,april,may,june,july,august,september,october,november,december"],
  ["Primary colors of paint", "red,blue,yellow"],
  ["Colors of a traffic light", "red,amber|yellow,green"],
  ["Weekend days", "saturday,sunday"],
  ["Medals at the Olympics", "gold,silver,bronze"],
  ["Simple tenses", "past,present,future"],
  ["Suits in a deck of cards", "hearts,diamonds,clubs,spades"],
  ["The five senses", "sight,hearing,smell,taste,touch"],
  ["States of matter", "solid,liquid,gas,plasma"],
  ["Blood groups", "a,b,ab,o"],
  ["Chess pieces", "king,queen,rook,bishop,knight,pawn"],
  ["Primary colors of light", "red,green,blue"],
  ["Days of the week starting with T", "tuesday,thursday"],
  ["Months starting with J", "january,june,july"],
  ["Months ending in -ber", "september,october,november,december"],
];

const T2: [string, string][] = [
  ["Planets of the solar system", "mercury,venus,earth,mars,jupiter,saturn,uranus,neptune"],
  ["Oceans of the world", "atlantic|atlantic ocean,pacific|pacific ocean,indian|indian ocean,arctic|arctic ocean,southern|southern ocean"],
  ["Continents", "africa,antarctica,asia,europe,north america,south america,australia|oceania"],
  ["Prime numbers under 20", "2,3,5,7,11,13,17,19"],
  ["Zodiac signs", "aries,taurus,gemini,cancer,leo,virgo,libra,scorpio,sagittarius,capricorn,aquarius,pisces"],
  ["Noble gases", "helium,neon,argon,krypton,xenon,radon"],
  ["Citrus fruits", "orange,lemon,lime,grapefruit,tangerine|mandarin,pomelo,clementine"],
  ["Big Six English football clubs", "arsenal,chelsea,liverpool,manchester city,manchester united,tottenham|tottenham hotspur|spurs"],
  ["Months with 31 days", "january,march,may,july,august,october,december"],
  ["Months with exactly 30 days", "april,june,september,november"],
  ["Parts of speech", "noun,verb,adjective,adverb,pronoun,preposition,conjunction,interjection"],
  ["Types of triangle by sides", "equilateral,isosceles,scalene"],
  ["Types of triangle by angles", "acute,right,obtuse"],
  ["Four-sided shapes", "square,rectangle,rhombus,parallelogram,trapezium|trapezoid,kite"],
  ["The Great Lakes", "superior,michigan,huron,erie,ontario"],
  ["Letter names of musical notes", "a,b,c,d,e,f,g"],
  ["Roman numeral symbols", "i,v,x,l,c,d,m"],
  ["Secondary colors of paint", "orange,green,purple|violet"],
  ["The basic tastes", "sweet,sour,salty|salt,bitter,umami"],
  ["Types of rock", "igneous,sedimentary,metamorphic"],
  ["Layers of the Earth", "crust,mantle,outer core,inner core"],
  ["Classes of vertebrates", "mammal|mammals,bird|birds,reptile|reptiles,amphibian|amphibians,fish|fishes"],
  ["The Big Five of Africa", "lion,leopard,elephant,rhinoceros|rhino,buffalo|cape buffalo"],
  ["Big cats of the genus Panthera", "lion,tiger,leopard,jaguar,snow leopard"],
  ["Chambers of the heart", "left atrium,right atrium,left ventricle,right ventricle"],
  ["Types of blood vessel", "artery|arteries,vein|veins,capillary|capillaries"],
  ["Even numbers from 1 to 10", "2,4,6,8,10"],
  ["Odd numbers under 10", "1,3,5,7,9"],
  ["Perfect squares under 50", "1,4,9,16,25,36,49"],
  ["Powers of 2 from 2 to 128", "2,4,8,16,32,64,128"],
  ["Popular car brands", "toyota,honda,ford,chevrolet|chevy,bmw,mercedes benz|mercedes,audi,volkswagen|vw,nissan,hyundai,kia,tesla,lexus,mazda,peugeot,volvo,porsche,ferrari,lamborghini,jeep,suzuki,subaru"],
  ["Branches of government", "executive,legislature|legislative,judiciary|judicial"],
  ["Great apes", "chimpanzee|chimp,bonobo,gorilla,orangutan"],
  ["Layers of the atmosphere", "troposphere,stratosphere,mesosphere,thermosphere,exosphere"],
  ["Intercardinal directions", "north east|northeast,north west|northwest,south east|southeast,south west|southwest"],
  ["Units of time shorter than a day", "second|seconds,minute|minutes,hour|hours"],
  ["Official languages of the United Nations", "arabic,chinese,english,french,russian,spanish"],
  ["Prime numbers between 20 and 50", "23,29,31,37,41,43,47"],
  ["Multiples of 7 up to 50", "7,14,21,28,35,42,49"],
  ["Factors of 24", "1,2,3,4,6,8,12,24"],
  ["Metric units of length", "millimeter|millimetre|mm,centimeter|centimetre|cm,meter|metre|m,kilometer|kilometre|km"],
];

const T3: [string, string][] = [
  ["Nigerian states starting with A", "abia,adamawa,akwa ibom,anambra"],
  ["Nigerian states starting with B", "bauchi,bayelsa,benue,borno"],
  ["Nigerian states starting with K", "kaduna,kano,katsina,kebbi,kogi,kwara"],
  ["Nigerian states starting with E", "ebonyi,edo,ekiti,enugu"],
  ["Nigerian states starting with O", "ogun,ondo,osun,oyo"],
  ["Nigerian states starting with N", "nasarawa,niger"],
  ["Nigerian states starting with C or D", "cross river,delta"],
  ["Nigerian states starting with I or L", "imo,lagos"],
  ["Nigerian states starting with S or R", "sokoto,rivers"],
  ["Nigerian states starting with T, Y or Z", "taraba,yobe,zamfara"],
  ["Countries starting with A", "afghanistan,albania,algeria,andorra,angola,antigua and barbuda,argentina,armenia,australia,austria,azerbaijan"],
  ["Countries starting with B", "bahamas,bahrain,bangladesh,barbados,belarus,belgium,belize,benin,bhutan,bolivia,bosnia and herzegovina,botswana,brazil,brunei,bulgaria,burkina faso,burundi"],
  ["Countries starting with C", "cabo verde|cape verde,cambodia,cameroon,canada,central african republic,chad,chile,china,colombia,comoros,congo|republic of the congo,costa rica,cote d'ivoire|ivory coast,croatia,cuba,cyprus,czechia|czech republic"],
  ["Countries starting with G", "gabon,gambia,georgia,germany,ghana,greece,grenada,guatemala,guinea,guinea bissau,guyana"],
  ["Countries starting with M", "madagascar,malawi,malaysia,maldives,mali,malta,marshall islands,mauritania,mauritius,mexico,micronesia,moldova,monaco,mongolia,montenegro,morocco,mozambique,myanmar"],
  ["Countries starting with S", "saint kitts and nevis,saint lucia,saint vincent and the grenadines,samoa,san marino,sao tome and principe,saudi arabia,senegal,serbia,seychelles,sierra leone,singapore,slovakia,slovenia,solomon islands,somalia,south africa,south sudan,spain,sri lanka,sudan,suriname,sweden,switzerland,syria"],
  ["West African countries", "benin,burkina faso,cabo verde|cape verde,cote d'ivoire|ivory coast,gambia,ghana,guinea,guinea bissau,liberia,mali,mauritania,niger,nigeria,senegal,sierra leone,togo"],
  ["Nigerian geopolitical zones", "north central,north east,north west,south east,south south,south west"],
  ["The three major Nigerian languages", "hausa,yoruba,igbo"],
  ["Branches of the Nigerian armed forces", "army,navy,air force"],
  ["Mobile networks in Nigeria", "mtn,airtel,glo|globacom,9mobile|etisalat"],
  ["Members of the Beatles", "john lennon|john,paul mccartney|paul,george harrison|george,ringo starr|ringo"],
  ["The Seven Dwarfs", "doc,grumpy,happy,sleepy,bashful,sneezy,dopey"],
  ["Hogwarts houses", "gryffindor,hufflepuff,ravenclaw,slytherin"],
  ["Colors of the Olympic rings", "blue,yellow,black,green,red"],
  ["Colors of the Nigerian flag", "green,white"],
  ["Colors of the Ghana flag", "red,gold|yellow,green,black"],
  ["Colors of the Italian flag", "green,white,red"],
  ["Colors of the French flag", "blue,white,red"],
  ["Colors of the Jamaican flag", "green,gold|yellow,black"],
  ["Colors of the US flag", "red,white,blue"],
  ["Colors of the Kenyan flag", "black,red,green,white"],
  ["Colors of the South African flag", "red,blue,green,yellow|gold,black,white"],
  ["Colors of the German flag", "black,red,gold|yellow"],
  ["Planets with rings", "jupiter,saturn,uranus,neptune"],
  ["Terrestrial (rocky) planets", "mercury,venus,earth,mars"],
  ["Planets starting with M", "mercury,mars"],
  ["The first five Greek letters", "alpha,beta,gamma,delta,epsilon"],
  ["NATO phonetic words for A to E", "alfa|alpha,bravo,charlie,delta,echo"],
];

// Flat array used everywhere. Index is stable (scoring uses CATS[idx]).
export const CATS: [string, string][] = [...T1, ...T2, ...T3];

// Tier boundary indices — used by shuffle to preserve easy→hard order.
export const TIER_CUTS = [T1.length, T1.length + T2.length]; // [20, 61]

export const DUR = 20000;
export const GRACE = 2500;
export const ROUNDS = 10;

export type AnswerStatus = "none" | "invalid" | "unique" | "dup";
export interface RoundAnswer { uid: string; name: string; text: string }
export interface RoundResult {
  uid: string; name: string; text: string; canon: string;
  status: AnswerStatus; points: number; n: number;
}

// ---------------------------------------------------------------------------
// norm — canonical form for comparison.
// Strips accents, lowercases, normalises hyphens/dashes to spaces,
// strips leading "the ", strips all punctuation except apostrophe,
// collapses whitespace, strips trailing sentence punctuation.
// ---------------------------------------------------------------------------
export function norm(s: unknown): string {
  return String(s == null ? "" : s)
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")                       // strip combining accents
    .toLowerCase()
    .replace(/[\u2018\u2019\u201a\u201b\u0060]/g, "\u0027") // curly/backtick → straight apostrophe
    .replace(/[\u2013\u2014\u2012\-_]/g, " ")              // dashes → space
    .replace(/\s+/g, " ")
    .trim()
    .replace(/^the\s+/, "")                                 // strip leading "the "
    .replace(/[^a-z0-9 \u0027]/g, " ")                     // strip everything else
    .replace(/\s+/g, " ")
    .trim()
    .replace(/[.!?]+$/, "")
    .trim();
}

// Builds a map from every accepted spelling to its canonical (first) answer.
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

// answers: [{uid, name, text}] for one round. Returns one result per player.
// Unique valid answer = 1 point. Same valid answer from 2+ players = 0 for all.
// An answer not on the list = 0.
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

// Shuffle within tiers so the game always goes easy → medium → hard.
export function shuffle<T>(a: T[]): T[] {
  a = a.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// Returns ROUNDS indices drawn proportionally from each tier, sorted easy→hard.
export function pickRoundOrder(total: number = ROUNDS): number[] {
  const t1 = T1.length, t2 = T2.length, t3 = T3.length;
  const t1Start = 0, t2Start = t1, t3Start = t1 + t2;

  // Distribute rounds: ~30% T1, ~40% T2, ~30% T3 (round counts depend on total)
  const n1 = Math.round(total * 0.3);
  const n3 = Math.round(total * 0.3);
  const n2 = total - n1 - n3;

  const pick = (start: number, len: number, n: number): number[] =>
    shuffle(Array.from({ length: len }, (_, i) => start + i)).slice(0, Math.min(n, len));

  return [...pick(t1Start, t1, n1), ...pick(t2Start, t2, n2), ...pick(t3Start, t3, n3)];
}

// ---------------------------------------------------------------------------
// Prompt helper — turns a category name into a natural "Name one X" sentence.
// Pure display; never touches scoring.
// ---------------------------------------------------------------------------
const PROMPT_OVERRIDES: Record<string, string> = {
  "Vowels": "Name one vowel",
  "Cardinal directions": "Name one cardinal direction",
  "Colors of the rainbow": "Name one color of the rainbow",
  "Seasons of the year": "Name one season of the year",
  "Days of the week": "Name one day of the week",
  "Months of the year": "Name one month of the year",
  "Primary colors of paint": "Name one primary color of paint",
  "Colors of a traffic light": "Name one color of a traffic light",
  "Weekend days": "Name one day of the weekend",
  "Medals at the Olympics": "Name one Olympic medal",
  "Simple tenses": "Name one simple tense",
  "Suits in a deck of cards": "Name one suit in a deck of cards",
  "The five senses": "Name one of the five senses",
  "States of matter": "Name one state of matter",
  "Blood groups": "Name one blood group",
  "Chess pieces": "Name one chess piece",
  "Primary colors of light": "Name one primary color of light",
  "Days of the week starting with T": "Name a day of the week that starts with T",
  "Months starting with J": "Name a month that starts with J",
  "Months ending in -ber": "Name a month ending in -ber",
  "Planets of the solar system": "Name one planet of the solar system",
  "Oceans of the world": "Name one ocean of the world",
  "Continents": "Name one continent",
  "Prime numbers under 20": "Name one prime number under 20",
  "Zodiac signs": "Name one zodiac sign",
  "Noble gases": "Name one noble gas",
  "Citrus fruits": "Name one citrus fruit",
  "Big Six English football clubs": "Name one of the Big Six English football clubs",
  "Months with 31 days": "Name a month with 31 days",
  "Months with exactly 30 days": "Name a month with exactly 30 days",
  "Parts of speech": "Name one part of speech",
  "Types of triangle by sides": "Name one type of triangle by its sides",
  "Types of triangle by angles": "Name one type of triangle by its angles",
  "Four-sided shapes": "Name one four-sided shape",
  "The Great Lakes": "Name one of the Great Lakes",
  "Letter names of musical notes": "Name one letter used for a musical note",
  "Roman numeral symbols": "Name one Roman numeral symbol",
  "Secondary colors of paint": "Name one secondary color of paint",
  "The basic tastes": "Name one of the basic tastes",
  "Types of rock": "Name one type of rock",
  "Layers of the Earth": "Name one layer of the Earth",
  "Classes of vertebrates": "Name one class of vertebrates",
  "The Big Five of Africa": "Name one of the Big Five of Africa",
  "Big cats of the genus Panthera": "Name one big cat of the genus Panthera",
  "Chambers of the heart": "Name one chamber of the heart",
  "Types of blood vessel": "Name one type of blood vessel",
  "Even numbers from 1 to 10": "Name one even number from 1 to 10",
  "Odd numbers under 10": "Name one odd number under 10",
  "Perfect squares under 50": "Name one perfect square under 50",
  "Powers of 2 from 2 to 128": "Name one power of 2 between 2 and 128",
  "Popular car brands": "Name one popular car brand",
  "Branches of government": "Name one branch of government",
  "Great apes": "Name one great ape",
  "Layers of the atmosphere": "Name one layer of the atmosphere",
  "Intercardinal directions": "Name one intercardinal direction",
  "Units of time shorter than a day": "Name one unit of time shorter than a day",
  "Official languages of the United Nations": "Name one official language of the United Nations",
  "Prime numbers between 20 and 50": "Name one prime number between 20 and 50",
  "Multiples of 7 up to 50": "Name one multiple of 7 up to 50",
  "Factors of 24": "Name one factor of 24",
  "Metric units of length": "Name one metric unit of length",
  "Nigerian states starting with A": "Name one Nigerian state starting with A",
  "Nigerian states starting with B": "Name one Nigerian state starting with B",
  "Nigerian states starting with K": "Name one Nigerian state starting with K",
  "Nigerian states starting with E": "Name one Nigerian state starting with E",
  "Nigerian states starting with O": "Name one Nigerian state starting with O",
  "Nigerian states starting with N": "Name one Nigerian state starting with N",
  "Nigerian states starting with C or D": "Name one Nigerian state starting with C or D",
  "Nigerian states starting with I or L": "Name one Nigerian state starting with I or L",
  "Nigerian states starting with S or R": "Name one Nigerian state starting with S or R",
  "Nigerian states starting with T, Y or Z": "Name one Nigerian state starting with T, Y, or Z",
  "Countries starting with A": "Name one country starting with A",
  "Countries starting with B": "Name one country starting with B",
  "Countries starting with C": "Name one country starting with C",
  "Countries starting with G": "Name one country starting with G",
  "Countries starting with M": "Name one country starting with M",
  "Countries starting with S": "Name one country starting with S",
  "West African countries": "Name one West African country",
  "Nigerian geopolitical zones": "Name one Nigerian geopolitical zone",
  "The three major Nigerian languages": "Name one of the three major Nigerian languages",
  "Branches of the Nigerian armed forces": "Name one branch of the Nigerian armed forces",
  "Mobile networks in Nigeria": "Name one mobile network in Nigeria",
  "Members of the Beatles": "Name one member of the Beatles",
  "The Seven Dwarfs": "Name one of the Seven Dwarfs",
  "Hogwarts houses": "Name one Hogwarts house",
  "Colors of the Olympic rings": "Name one color of the Olympic rings",
  "Colors of the Nigerian flag": "Name one color of the Nigerian flag",
  "Colors of the Ghana flag": "Name one color of the Ghana flag",
  "Colors of the Italian flag": "Name one color of the Italian flag",
  "Colors of the French flag": "Name one color of the French flag",
  "Colors of the Jamaican flag": "Name one color of the Jamaican flag",
  "Colors of the US flag": "Name one color of the US flag",
  "Colors of the Kenyan flag": "Name one color of the Kenyan flag",
  "Colors of the South African flag": "Name one color of the South African flag",
  "Colors of the German flag": "Name one color of the German flag",
  "Planets with rings": "Name one planet with rings",
  "Terrestrial (rocky) planets": "Name one terrestrial (rocky) planet",
  "Planets starting with M": "Name one planet starting with M",
  "The first five Greek letters": "Name one of the first five Greek letters",
  "NATO phonetic words for A to E": "Name one NATO phonetic word for the letters A to E",
};

export function categoryPrompt(catName: string): string {
  return PROMPT_OVERRIDES[catName] ?? `Name one: ${catName}`;
}
