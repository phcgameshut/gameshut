// Only One: shared game logic (used by the browser UI and the trusted scoring API route).
// CATS, norm, keyMap, scoreRound and shuffle are ported unchanged from the tested prototype;
// only TypeScript types were added.

export const CATS: [string, string][] = [
["Colors of the rainbow","red,orange,yellow,green,blue,indigo,violet"],
["Days of the week","monday,tuesday,wednesday,thursday,friday,saturday,sunday"],
["Months of the year","january,february,march,april,may,june,july,august,september,october,november,december"],
["Planets of the solar system","mercury,venus,earth,mars,jupiter,saturn,uranus,neptune"],
["Continents","africa,antarctica,asia,europe,north america,south america,australia|oceania"],
["Prime numbers under 20","2,3,5,7,11,13,17,19"],
["Primary colors of paint","red,blue,yellow"],
["Oceans of the world","atlantic|atlantic ocean,pacific|pacific ocean,indian|indian ocean,arctic|arctic ocean,southern|southern ocean"],
["Nigerian states starting with A","abia,adamawa,akwa ibom,anambra"],
["Nigerian states starting with B","bauchi,bayelsa,benue,borno"],
["Nigerian states starting with K","kaduna,kano,katsina,kebbi,kogi,kwara"],
["Nigerian states starting with E","ebonyi,edo,ekiti,enugu"],
["Nigerian states starting with O","ogun,ondo,osun,oyo"],
["Nigerian states starting with N","nasarawa,niger"],
["Nigerian states starting with C or D","cross river,delta"],
["Nigerian states starting with I or L","imo,lagos"],
["Nigerian states starting with S or R","sokoto,rivers"],
["Nigerian states starting with T, Y or Z","taraba,yobe,zamfara"],
["Countries starting with A","afghanistan,albania,algeria,andorra,angola,antigua and barbuda,argentina,armenia,australia,austria,azerbaijan"],
["Countries starting with B","bahamas,bahrain,bangladesh,barbados,belarus,belgium,belize,benin,bhutan,bolivia,bosnia and herzegovina,botswana,brazil,brunei,bulgaria,burkina faso,burundi"],
["Countries starting with C","cabo verde|cape verde,cambodia,cameroon,canada,central african republic,chad,chile,china,colombia,comoros,congo|republic of the congo,costa rica,cote d'ivoire|ivory coast,croatia,cuba,cyprus,czechia|czech republic"],
["Countries starting with G","gabon,gambia,georgia,germany,ghana,greece,grenada,guatemala,guinea,guinea bissau,guyana"],
["Countries starting with M","madagascar,malawi,malaysia,maldives,mali,malta,marshall islands,mauritania,mauritius,mexico,micronesia,moldova,monaco,mongolia,montenegro,morocco,mozambique,myanmar"],
["Countries starting with S","saint kitts and nevis,saint lucia,saint vincent and the grenadines,samoa,san marino,sao tome and principe,saudi arabia,senegal,serbia,seychelles,sierra leone,singapore,slovakia,slovenia,solomon islands,somalia,south africa,south korea,south sudan,spain,sri lanka,sudan,suriname,sweden,switzerland,syria"],
["West African countries","benin,burkina faso,cabo verde|cape verde,cote d'ivoire|ivory coast,gambia,ghana,guinea,guinea bissau,liberia,mali,mauritania,niger,nigeria,senegal,sierra leone,togo"],
["Popular car brands","toyota,honda,ford,chevrolet,bmw,mercedes benz|mercedes,audi,volkswagen,nissan,hyundai,kia,tesla,lexus,mazda,peugeot,volvo,porsche,ferrari,lamborghini,jeep,suzuki,subaru"],
["Big Six English football clubs","arsenal,chelsea,liverpool,manchester city,manchester united,tottenham|tottenham hotspur|spurs"],
["Citrus fruits","orange,lemon,lime,grapefruit,tangerine|mandarin,pomelo,clementine"],
["Vowels","a,e,i,o,u"],
["Seasons of the year","spring,summer,autumn|fall,winter"],
["Cardinal directions","north,south,east,west"],
["Colors of the Olympic rings","blue,yellow,black,green,red"],
["Colors of the Nigerian flag","green,white"],
["Colors of the Ghana flag","red,gold|yellow,green,black"],
["Colors of the Italian flag","green,white,red"],
["Colors of the French flag","blue,white,red"],
["Colors of the Jamaican flag","green,gold|yellow,black"],
["Colors of a traffic light","red,amber|yellow,green"],
["Planets with rings","jupiter,saturn,uranus,neptune"],
["Terrestrial (rocky) planets","mercury,venus,earth,mars"],
["Planets starting with M","mercury,mars"],
["Zodiac signs","aries,taurus,gemini,cancer,leo,virgo,libra,scorpio,sagittarius,capricorn,aquarius,pisces"],
["Chess pieces","king,queen,rook,bishop,knight,pawn"],
["Suits in a deck of cards","hearts,diamonds,clubs,spades"],
["The five senses","sight,hearing,smell,taste,touch"],
["Noble gases","helium,neon,argon,krypton,xenon,radon"],
["Blood groups","a,b,ab,o"],
["Types of triangle by sides","equilateral,isosceles,scalene"],
["Types of triangle by angles","acute,right,obtuse"],
["Four-sided shapes","square,rectangle,rhombus,parallelogram,trapezium|trapezoid,kite"],
["Months with 31 days","january,march,may,july,august,october,december"],
["Months with exactly 30 days","april,june,september,november"],
["Months starting with J","january,june,july"],
["Months ending in -ber","september,october,november,december"],
["Days of the week starting with T","tuesday,thursday"],
["Weekend days","saturday,sunday"],
["Nigerian geopolitical zones","north central,north east,north west,south east,south south,south west"],
["The three major Nigerian languages","hausa,yoruba,igbo"],
["Branches of the Nigerian armed forces","army,navy,air force"],
["Branches of government","executive,legislature|legislative,judiciary|judicial"],
["Mobile networks in Nigeria","mtn,airtel,glo|globacom,9mobile|etisalat"],
["Members of the Beatles","john lennon|john,paul mccartney|paul,george harrison|george,ringo starr|ringo"],
["The Seven Dwarfs","doc,grumpy,happy,sleepy,bashful,sneezy,dopey"],
["Hogwarts houses","gryffindor,hufflepuff,ravenclaw,slytherin"],
["The Great Lakes","superior,michigan,huron,erie,ontario"],
["Letter names of musical notes","a,b,c,d,e,f,g"],
["Roman numeral symbols","i,v,x,l,c,d,m"],
["Even numbers from 1 to 10","2,4,6,8,10"],
["Odd numbers under 10","1,3,5,7,9"],
["Perfect squares under 50","1,4,9,16,25,36,49"],
["Multiples of 7 up to 50","7,14,21,28,35,42,49"],
["Factors of 24","1,2,3,4,6,8,12,24"],
["Prime numbers between 20 and 50","23,29,31,37,41,43,47"],
["Powers of 2 from 2 to 128","2,4,8,16,32,64,128"],
["States of matter","solid,liquid,gas,plasma"],
["Medals at the Olympics","gold,silver,bronze"],
["Parts of speech","noun,verb,adjective,adverb,pronoun,preposition,conjunction,interjection"],
["Simple tenses","past,present,future"],
["The first five Greek letters","alpha,beta,gamma,delta,epsilon"],
["NATO phonetic words for A to E","alfa|alpha,bravo,charlie,delta,echo"],
["The Big Five of Africa","lion,leopard,elephant,rhinoceros|rhino,buffalo|cape buffalo"],
["Classes of vertebrates","mammal|mammals,bird|birds,reptile|reptiles,amphibian|amphibians,fish|fishes"],
["Great apes","chimpanzee|chimp,bonobo,gorilla,orangutan"],
["Big cats of the genus Panthera","lion,tiger,leopard,jaguar,snow leopard"],
["Types of blood vessel","artery|arteries,vein|veins,capillary|capillaries"],
["Chambers of the heart","left atrium,right atrium,left ventricle,right ventricle"],
["Layers of the Earth","crust,mantle,outer core,inner core"],
["Layers of the atmosphere","troposphere,stratosphere,mesosphere,thermosphere,exosphere"],
["Types of rock","igneous,sedimentary,metamorphic"],
["Primary colors of light","red,green,blue"],
["Secondary colors of paint","orange,green,purple|violet"],
["The basic tastes","sweet,sour,salty|salt,bitter,umami"],
["Intercardinal directions","north east|northeast,north west|northwest,south east|southeast,south west|southwest"],
["Units of time shorter than a day","second|seconds,minute|minutes,hour|hours"],
["Metric units of length","millimeter|millimetre,centimeter|centimetre,meter|metre,kilometer|kilometre"],
["Official languages of the United Nations","arabic,chinese,english,french,russian,spanish"],
["Colors of the US flag","red,white,blue"],
["Colors of the Kenyan flag","black,red,green,white"],
["Colors of the South African flag","red,blue,green,yellow|gold,black,white"],
["Colors of the German flag","black,red,gold|yellow"],
];

export const DUR = 20000;
export const GRACE = 2500;
export const ROUNDS = 10;

export type AnswerStatus = "none" | "invalid" | "unique" | "dup";
export interface RoundAnswer { uid: string; name: string; text: string }
export interface RoundResult {
  uid: string; name: string; text: string; canon: string;
  status: AnswerStatus; points: number; n: number;
}

// Same text, same answer: ignore case, accents, hyphens and extra spaces.
// Spelling still has to be exact.
export function norm(s: unknown): string {
  return String(s == null ? "" : s).normalize("NFD").replace(/[̀-ͯ]/g, "")
    .toLowerCase().replace(/[‘’`]/g, "'").replace(/[-–—_]/g, " ")
    .replace(/\s+/g, " ").trim().replace(/[.!?]+$/, "").trim();
}

// Builds a map from every accepted spelling to its main answer.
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
// An answer that is not on the list (including a misspelling) = 0.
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
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
