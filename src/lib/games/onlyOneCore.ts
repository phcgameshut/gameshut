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
// CATEGORIES  [name, answers, packId]
//
// TIERS = ANSWER POOL SIZE, not difficulty.
// T1 = big pool  (8+ answers → massive collisions, everyone knows them)
// T2 = medium    (4-7 answers → some collisions)
// T3 = small     (2-4 answers → rounds 7-10, deliberate choices)
//
// The game is social. Everyone knows the answers.
// Fun = two people writing the same word and cancelling out.
// ---------------------------------------------------------------------------
type Cat = [string, string, string];

// ═══════════════════════════════════════════════════════════════════════════
// GENERAL KNOWLEDGE — TIER 1   (big pools, 7+ answers)
// ═══════════════════════════════════════════════════════════════════════════
const GK1: Cat[] = [
  // Time & calendar
  ["Days of the week",                "monday,tuesday,wednesday,thursday,friday,saturday,sunday",                                                                                            "general"],
  ["Months of the year",              "january,february,march,april,may,june,july,august,september,october,november,december",                                                               "general"],
  ["Months with 31 days",             "january,march,may,july,august,october,december",                                                                                                      "general"],

  // Geography — big pools
  ["Continents",                      "africa,antarctica,asia,europe,north america,south america,australia|oceania",                                                                         "general"],
  ["Oceans of the world",             "atlantic|atlantic ocean,pacific|pacific ocean,indian|indian ocean,arctic|arctic ocean,southern|southern ocean",                                       "general"],
  ["West African countries",          "benin,burkina faso,cabo verde|cape verde,cote d'ivoire|ivory coast,gambia,ghana,guinea,guinea bissau,liberia,mali,mauritania,niger,nigeria,senegal,sierra leone,togo", "general"],
  ["East African countries",          "burundi,comoros,djibouti,eritrea,ethiopia,kenya,madagascar,malawi,mauritius,mozambique,rwanda,seychelles,somalia,south sudan,tanzania,uganda,zambia,zimbabwe", "general"],
  ["Southern African countries",      "angola,botswana,eswatini|swaziland,lesotho,malawi,mozambique,namibia,south africa,zambia,zimbabwe",                                                   "general"],
  ["Countries in South America",      "argentina,bolivia,brazil,chile,colombia,ecuador,guyana,paraguay,peru,suriname,uruguay,venezuela",                                                     "general"],
  ["Countries in Southeast Asia",     "brunei,cambodia,indonesia,laos,malaysia,myanmar|burma,philippines,singapore,thailand,timor leste|east timor,vietnam",                                "general"],
  ["Countries starting with A",       "afghanistan,albania,algeria,andorra,angola,antigua and barbuda,argentina,armenia,australia,austria,azerbaijan",                                       "general"],
  ["Countries starting with B",       "bahamas,bahrain,bangladesh,barbados,belarus,belgium,belize,benin,bhutan,bolivia,bosnia and herzegovina,botswana,brazil,brunei,bulgaria,burkina faso,burundi", "general"],
  ["Countries starting with C",       "cabo verde|cape verde,cambodia,cameroon,canada,central african republic,chad,chile,china,colombia,comoros,congo|republic of the congo,costa rica,cote d'ivoire|ivory coast,croatia,cuba,cyprus,czechia|czech republic", "general"],
  ["Countries starting with S",       "saint kitts and nevis,saint lucia,saint vincent and the grenadines,samoa,san marino,sao tome and principe,saudi arabia,senegal,serbia,seychelles,sierra leone,singapore,slovakia,slovenia,solomon islands,somalia,south africa,south sudan,spain,sri lanka,sudan,suriname,sweden,switzerland,syria", "general"],
  ["Countries starting with M",       "madagascar,malawi,malaysia,maldives,mali,malta,marshall islands,mauritania,mauritius,mexico,micronesia,moldova,monaco,mongolia,montenegro,morocco,mozambique,myanmar", "general"],
  ["Countries starting with G",       "gabon,gambia,georgia,germany,ghana,greece,grenada,guatemala,guinea,guinea bissau,guyana",                                                             "general"],
  ["Nigerian states starting with K", "kaduna,kano,katsina,kebbi,kogi,kwara",                                                                                                                "general"],
  ["Nigerian states starting with O", "ogun,ondo,osun,oyo",                                                                                                                                  "general"],

  // Science & nature — big pools
  ["Planets of the solar system",     "mercury,venus,earth,mars,jupiter,saturn,uranus,neptune",                                                                                              "general"],
  ["Colors of the rainbow",           "red,orange,yellow,green,blue,indigo,violet",                                                                                                          "general"],
  ["Noble gases",                     "helium,neon,argon,krypton,xenon,radon",                                                                                                               "general"],
  ["Classes of vertebrates",          "mammal|mammals,bird|birds,reptile|reptiles,amphibian|amphibians,fish|fishes",                                                                         "general"],
  ["Parts of speech",                 "noun,verb,adjective,adverb,pronoun,preposition,conjunction,interjection",                                                                             "general"],
  ["Zodiac signs",                    "aries,taurus,gemini,cancer,leo,virgo,libra,scorpio,sagittarius,capricorn,aquarius,pisces",                                                            "general"],
  ["Types of rock",                   "igneous,sedimentary,metamorphic",                                                                                                                     "general"],
  ["Layers of the atmosphere",        "troposphere,stratosphere,mesosphere,thermosphere,exosphere",                                                                                          "general"],
  ["First ten elements (periodic table)","hydrogen,helium,lithium,beryllium,boron,carbon,nitrogen,oxygen,fluorine,neon",                                                                     "general"],
  ["Organs of the human body",        "heart,lungs|lung,liver,kidneys|kidney,brain,stomach,intestines|intestine,pancreas,spleen,bladder",                                                    "general"],
  ["Types of blood vessel",           "artery|arteries,vein|veins,capillary|capillaries",                                                                                                   "general"],
  ["African mammals",                 "lion,elephant,giraffe,zebra,hippopotamus|hippo,rhinoceros|rhino,cheetah,leopard,gorilla,chimpanzee|chimp,buffalo|cape buffalo,wildebeest,hyena,warthog", "general"],
  ["Tropical fruits",                 "mango,pineapple,papaya|pawpaw,guava,banana,coconut,passion fruit,jackfruit,lychee,durian",                                                            "general"],
  ["Citrus fruits",                   "orange,lemon,lime,grapefruit,tangerine|mandarin,pomelo,clementine",                                                                                   "general"],

  // Knowledge & culture — big pools
  ["Chess pieces",                    "king,queen,rook,bishop,knight,pawn",                                                                                                                  "general"],
  ["Popular car brands",              "toyota,honda,ford,chevrolet|chevy,bmw,mercedes benz|mercedes,audi,volkswagen|vw,nissan,hyundai,kia,tesla,lexus,mazda,peugeot,volvo,porsche,ferrari,lamborghini,jeep,suzuki,subaru", "general"],
  ["Roman numeral symbols",           "i,v,x,l,c,d,m",                                                                                                                                      "general"],
  ["Perfect squares under 50",        "1,4,9,16,25,36,49",                                                                                                                                  "general"],
  ["Prime numbers under 20",          "2,3,5,7,11,13,17,19",                                                                                                                                "general"],
  ["The Great Lakes",                 "superior,michigan,huron,erie,ontario",                                                                                                                "general"],
  ["Hogwarts houses",                 "gryffindor,hufflepuff,ravenclaw,slytherin",                                                                                                           "general"],
  ["The Seven Dwarfs",                "doc,grumpy,happy,sleepy,bashful,sneezy,dopey",                                                                                                        "general"],
  ["Members of the Beatles",          "john lennon|john,paul mccartney|paul,george harrison|george,ringo starr|ringo",                                                                       "general"],
  ["Big Six English football clubs",  "arsenal,chelsea,liverpool,manchester city,manchester united,tottenham|tottenham hotspur|spurs",                                                        "general"],
  ["Premier League clubs (traditional)","arsenal,aston villa,chelsea,everton,liverpool,manchester city,manchester united,newcastle united|newcastle,tottenham|spurs,west ham|west ham united", "general"],
  ["African countries starting with N","namibia,niger,nigeria",                                                                                                                              "general"],
  ["African countries starting with S","south africa,south sudan,senegal,sierra leone,somalia,sudan,swaziland|eswatini,sao tome and principe|sao tome",                                      "general"],
  ["African countries starting with M","madagascar,malawi,mali,mauritania,mauritius,morocco,mozambique",                                                                                     "general"],
  ["African countries starting with C","cameroon,cape verde|cabo verde,central african republic,chad,comoros,congo|republic of the congo,cote d'ivoire|ivory coast",                         "general"],
  ["African countries starting with G","gabon,gambia,ghana,guinea,guinea bissau",                                                                                                            "general"],
  ["African countries starting with B","benin,botswana,burkina faso,burundi",                                                                                                                "general"],
  ["African countries starting with E","egypt,equatorial guinea,eritrea,eswatini|swaziland,ethiopia",                                                                                        "general"],
  ["African countries starting with T","tanzania,togo,tunisia",                                                                                                                              "general"],
  ["Types of triangle",               "equilateral,isosceles,scalene,right angled|right,acute,obtuse",                                                                                      "general"],
  ["Four-sided shapes",               "square,rectangle,rhombus,parallelogram,trapezium|trapezoid,kite",                                                                                     "general"],
  ["Nigerian public holidays",        "new year|new year's day,democracy day,workers day|labour day,eid el fitr|eid ul fitr,eid el kabir|eid ul adha,independence day,christmas day|christmas,boxing day,good friday,easter monday,mawlid|prophet's birthday|maulid", "general"],
  ["Nigerian dishes",                 "jollof rice,egusi soup,pounded yam,amala,eba|garri,suya,akara,moi moi,banga soup,ofe onugbu|bitter leaf soup,afang soup,edikang ikong,okpa,tuwo shinkafa,miyan kuka|baobab soup", "general"],
  ["Types of musical instrument",     "piano,guitar,violin,drums|drum kit,trumpet,flute,saxophone,cello,clarinet,harp,trombone,bass guitar,keyboard|electric piano",                        "general"],
  ["African musicians",               "burna boy,wizkid,davido,fela kuti|fela,2face idibia|2baba,yemi alade,tiwa savage,tems,asake,ayra starr,rema,ckay,olamide,phyno,flavour,diamond platnumz,youssou ndour", "general"],
  ["Nollywood actors",                "genevieve nnaji,omotola jalade|omotola,ramsey nouah,richard mofe damijo|rmd,ini edo,kate henshaw,olu jacobs,Pete edochie|pete edochie,funke akindele,mercy johnson|mercy johnson okojie", "general"],
  ["Types of polygon",                "triangle,quadrilateral|tetragon,pentagon,hexagon,heptagon,octagon,nonagon,decagon",                                                                   "general"],
];

// ═══════════════════════════════════════════════════════════════════════════
// GENERAL KNOWLEDGE — TIER 2   (medium pools, 4-7 answers)
// ═══════════════════════════════════════════════════════════════════════════
const GK2: Cat[] = [
  // Time
  ["Seasons of the year",             "spring,summer,autumn|fall,winter",                                                                                                                    "general"],
  ["Months with exactly 30 days",     "april,june,september,november",                                                                                                                       "general"],
  ["Months starting with J",          "january,june,july",                                                                                                                                   "general"],
  ["Months ending in -ber",           "september,october,november,december",                                                                                                                 "general"],

  // Geography — medium
  ["Layers of the Earth",             "crust,mantle,outer core,inner core",                                                                                                                  "general"],
  ["Nigerian geopolitical zones",     "north central,north east,north west,south east,south south,south west",                                                                               "general"],
  ["Nigerian states starting with A", "abia,adamawa,akwa ibom,anambra",                                                                                                                      "general"],
  ["Nigerian states starting with B", "bauchi,bayelsa,benue,borno",                                                                                                                          "general"],
  ["Nigerian states starting with E", "ebonyi,edo,ekiti,enugu",                                                                                                                              "general"],
  ["Nigerian states starting with N", "nasarawa,niger",                                                                                                                                      "general"],
  ["Nigerian states starting with C or D","cross river,delta",                                                                                                                               "general"],
  ["Nigerian states starting with I or L","imo,lagos",                                                                                                                                       "general"],
  ["Nigerian states starting with S or R","sokoto,rivers",                                                                                                                                   "general"],
  ["Nigerian states starting with T, Y or Z","taraba,yobe,zamfara",                                                                                                                         "general"],
  ["Intercardinal directions",        "north east|northeast,north west|northwest,south east|southeast,south west|southwest",                                                                 "general"],
  ["Official languages of the United Nations","arabic,chinese,english,french,russian,spanish",                                                                                               "general"],

  // Science
  ["The five senses",                 "sight,hearing,smell,taste,touch",                                                                                                                     "general"],
  ["States of matter",                "solid,liquid,gas,plasma",                                                                                                                             "general"],
  ["Blood groups",                    "a,b,ab,o",                                                                                                                                            "general"],
  ["Chambers of the heart",           "left atrium,right atrium,left ventricle,right ventricle",                                                                                             "general"],
  ["The Big Five of Africa",          "lion,leopard,elephant,rhinoceros|rhino,buffalo|cape buffalo",                                                                                         "general"],
  ["Big cats of the genus Panthera",  "lion,tiger,leopard,jaguar,snow leopard",                                                                                                              "general"],
  ["Great apes",                      "chimpanzee|chimp,bonobo,gorilla,orangutan",                                                                                                           "general"],
  ["The basic tastes",                "sweet,sour,salty|salt,bitter,umami",                                                                                                                  "general"],
  ["Types of cloud",                  "cumulus,stratus,cirrus,nimbus|nimbostratus,cumulonimbus,altostratus,altocumulus",                                                                      "general"],
  ["Planets with rings",              "jupiter,saturn,uranus,neptune",                                                                                                                       "general"],
  ["Terrestrial planets",             "mercury,venus,earth,mars",                                                                                                                            "general"],
  ["Types of chemical bond",          "ionic bond|ionic,covalent bond|covalent,metallic bond|metallic,hydrogen bond|hydrogen",                                                               "general"],
  ["Parts of a plant",                "roots|root,stem,leaves|leaf,flower,fruit,seed,bark",                                                                                                  "general"],
  ["Types of ecosystem",              "forest|tropical rainforest,grassland|savanna,desert,ocean|marine,freshwater|river|lake,tundra,wetland",                                               "general"],
  ["Renewable energy sources",        "solar,wind,hydro|hydropower|hydroelectric,geothermal,biomass|bioenergy,tidal|wave",                                                                   "general"],

  // Knowledge
  ["Suits in a deck of cards",        "hearts,diamonds,clubs,spades",                                                                                                                        "general"],
  ["Medals at the Olympics",          "gold,silver,bronze",                                                                                                                                  "general"],
  ["Cardinal directions",             "north,south,east,west",                                                                                                                               "general"],
  ["Branches of government",          "executive,legislature|legislative,judiciary|judicial",                                                                                                "general"],
  ["Simple tenses",                   "past,present,future",                                                                                                                                 "general"],
  ["Letter names of musical notes",   "a,b,c,d,e,f,g",                                                                                                                                      "general"],
  ["Powers of 2 from 2 to 128",       "2,4,8,16,32,64,128",                                                                                                                                 "general"],
  ["Metric units of length",          "millimeter|millimetre|mm,centimeter|centimetre|cm,meter|metre|m,kilometer|kilometre|km",                                                              "general"],
  ["The first five Greek letters",    "alpha,beta,gamma,delta,epsilon",                                                                                                                      "general"],
  ["NATO phonetic words for A to E",  "alfa|alpha,bravo,charlie,delta,echo",                                                                                                                 "general"],
  ["Mobile networks in Nigeria",      "mtn,airtel,glo|globacom,9mobile|etisalat",                                                                                                            "general"],
  ["The three major Nigerian languages","hausa,yoruba,igbo",                                                                                                                                 "general"],
  ["Branches of the Nigerian armed forces","army,navy,air force",                                                                                                                            "general"],
  ["Colors of the Olympic rings",     "blue,yellow,black,green,red",                                                                                                                         "general"],
  ["Olympic summer sports",           "athletics|track and field,swimming,gymnastics,boxing,football|soccer,basketball,tennis,cycling,volleyball,weightlifting,wrestling,judo,rowing,sailing,shooting,archery,taekwondo", "general"],
  ["FIFA World Cup winning countries", "brazil,germany|west germany,italy,argentina,france,uruguay,england,spain",                                                                           "general"],
  ["Types of triangle by angles",     "acute,right,obtuse",                                                                                                                                  "general"],
  ["Prime numbers between 20 and 50", "23,29,31,37,41,43,47",                                                                                                                                "general"],
  ["Multiples of 7 up to 50",         "7,14,21,28,35,42,49",                                                                                                                                 "general"],
  ["Factors of 24",                   "1,2,3,4,6,8,12,24",                                                                                                                                   "general"],
  ["Units of time shorter than a day","second|seconds,minute|minutes,hour|hours",                                                                                                            "general"],
  ["Types of angle",                  "acute,right,obtuse,straight,reflex,full",                                                                                                             "general"],
  ["Ball sports",                     "football|soccer,basketball,tennis,volleyball,rugby,cricket,baseball,golf,table tennis|ping pong,badminton,handball,water polo",                       "general"],
  ["Indoor sports",                   "basketball,boxing,table tennis|ping pong,badminton,gymnastics,wrestling,judo,weightlifting,swimming,volleyball",                                      "general"],
  ["African capitals starting with A","abuja,accra,addis ababa,algiers,asmara",                                                                                                              "general"],
  ["African capitals starting with K","kampala,khartoum,kigali,kinshasa",                                                                                                                    "general"],
  ["African capitals starting with L","lagos|not capital,libreville,lilongwe,lome,luanda,lusaka",                                                                                            "general"],
  ["Famous scientists",               "albert einstein,isaac newton,charles darwin,marie curie,stephen hawking,galileo galilei|galileo,nikola tesla,albert einstein,richard feynman",        "general"],
  ["Wonders of the world (new)",      "great wall of china|great wall,petra,christ the redeemer|christ redeemer,machu picchu,chichen itza,roman colosseum|colosseum,taj mahal",              "general"],
  ["Types of government",             "democracy,monarchy,republic,dictatorship,oligarchy,theocracy,communism|communist state,federation",                                                   "general"],
  ["Nigerian universities",           "university of lagos|unilag,university of ibadan|ui,obafemi awolowo university|oau|ife,university of nigeria nsukka|unn,ahmadu bello university|abu|abu zaria,university of benin|uniben,bayero university kano|buk", "general"],
  ["Things that come in pairs",       "shoes,gloves,socks,earrings,twins,eyes,lungs,kidneys,wings,scissors,trousers|pants",                                                                  "general"],
  ["Secondary colors of paint",       "orange,green,purple|violet",                                                                                                                          "general"],
  ["Inventors and their inventions",  "alexander graham bell|telephone,thomas edison|lightbulb|phonograph,wright brothers|airplane,tim berners lee|internet|world wide web,karl benz|car|automobile", "general"],
];

// ═══════════════════════════════════════════════════════════════════════════
// GENERAL KNOWLEDGE — TIER 3   (small pools, rounds 7-10)
// ═══════════════════════════════════════════════════════════════════════════
const GK3: Cat[] = [
  // Very small pools — everyone knows all answers, game is about clashing
  ["Primary colors of paint",         "red,blue,yellow",                                                                                                                                     "general"],
  ["Primary colors of light",         "red,green,blue",                                                                                                                                      "general"],
  ["Colors of a traffic light",       "red,amber|yellow,green",                                                                                                                              "general"],
  ["Vowels",                          "a,e,i,o,u",                                                                                                                                           "general"],
  ["Weekend days",                    "saturday,sunday",                                                                                                                                      "general"],
  ["Days of the week starting with T","tuesday,thursday",                                                                                                                                     "general"],
  ["Planets starting with M",         "mercury,mars",                                                                                                                                        "general"],
  ["Types of triangle by sides",      "equilateral,isosceles,scalene",                                                                                                                       "general"],
  ["Even numbers from 1 to 10",       "2,4,6,8,10",                                                                                                                                         "general"],
  ["Odd numbers under 10",            "1,3,5,7,9",                                                                                                                                           "general"],

  // Flag colors — small exact pools
  ["Colors of the Nigerian flag",     "green,white",                                                                                                                                         "general"],
  ["Colors of the French flag",       "blue,white,red",                                                                                                                                      "general"],
  ["Colors of the Italian flag",      "green,white,red",                                                                                                                                     "general"],
  ["Colors of the German flag",       "black,red,gold|yellow",                                                                                                                               "general"],
  ["Colors of the US flag",           "red,white,blue",                                                                                                                                      "general"],
  ["Colors of the Jamaican flag",     "green,gold|yellow,black",                                                                                                                             "general"],
  ["Colors of the Ghana flag",        "red,gold|yellow,green,black",                                                                                                                         "general"],
  ["Colors of the Kenyan flag",       "black,red,green,white",                                                                                                                               "general"],
  ["Colors of the South African flag","red,blue,green,yellow|gold,black,white",                                                                                                              "general"],
  ["Colors of the Rwandan flag",      "blue,yellow,green",                                                                                                                                   "general"],
  ["Colors of the Senegalese flag",   "green,yellow|gold,red",                                                                                                                               "general"],
  ["Colors of the Cameroonian flag",  "green,red,yellow",                                                                                                                                    "general"],

  // Very specific pools
  ["Branches of the Nigerian armed forces","army,navy,air force",                                                                                                                            "general"],
  ["Types of blood vessel",           "artery|arteries,vein|veins,capillary|capillaries",                                                                                                   "general"],
  ["Types of rock",                   "igneous,sedimentary,metamorphic",                                                                                                                     "general"],
  ["Bretton Woods institutions (original)","international monetary fund|imf,world bank|ibrd",                                                                                                "general"],
  ["Organs that filter the blood",    "kidneys|kidney,liver,spleen",                                                                                                                         "general"],
  ["Nigerian states starting with N", "nasarawa,niger",                                                                                                                                      "general"],
  ["Nigerian states starting with C or D","cross river,delta",                                                                                                                               "general"],
  ["Nigerian states starting with I or L","imo,lagos",                                                                                                                                       "general"],
  ["Nigerian states starting with S or R","sokoto,rivers",                                                                                                                                   "general"],
  ["Nigerian states starting with T, Y or Z","taraba,yobe,zamfara",                                                                                                                         "general"],
  ["The three major Nigerian languages","hausa,yoruba,igbo",                                                                                                                                 "general"],
  ["Hogwarts founders",               "godric gryffindor|gryffindor,helga hufflepuff|hufflepuff,rowena ravenclaw|ravenclaw,salazar slytherin|slytherin",                                     "general"],
];

// ═══════════════════════════════════════════════════════════════════════════
// FINANCE & BUSINESS — TIER 1   (big pools, 8+ answers everyone knows)
// ═══════════════════════════════════════════════════════════════════════════
const F1: Cat[] = [
  ["Major Nigerian commercial banks",
   "access bank|access,zenith bank|zenith,gtbank|guaranty trust bank|guaranty trust|gt bank,first bank|first bank of nigeria|fbn,uba|united bank for africa,fidelity bank|fidelity,sterling bank|sterling,union bank|union,wema bank|wema,stanbic ibtc|stanbic,polaris bank|polaris,keystone bank|keystone,citibank|citi",
   "finance"],
  ["Types of tax",
   "income tax|income|pit|personal income tax,corporate tax|corporate|company income tax|cit,value added tax|vat,capital gains tax|capital gains|cgt,withholding tax|withholding|wht,customs duty|customs|import duty,excise duty|excise,stamp duty|stamp,property tax|property",
   "finance"],
  ["Types of financial market",
   "stock market|stock|equity market|equity,bond market|bond|debt market|debt,money market|money,forex market|forex|fx|foreign exchange market|foreign exchange|currency market|currency,derivatives market|derivatives,commodities market|commodities|commodity market|commodity,real estate market|real estate|property market|property,insurance market|insurance",
   "finance"],
  ["Types of insurance",
   "life insurance|life,health insurance|health|hmo,motor insurance|motor|auto insurance|auto,property insurance|property|home insurance|home,marine insurance|marine,liability insurance|liability,travel insurance|travel,fire insurance|fire,agricultural insurance|agricultural|agric",
   "finance"],
  ["Types of financial instrument",
   "equity|stock|share,bond|fixed income,derivative,mutual fund|unit trust,exchange traded fund|etf,treasury bill|t-bill|tbill,commercial paper|cp,certificate of deposit|cd",
   "finance"],
  ["G20 member countries",
   "argentina,australia,brazil,canada,china,france,germany,india,indonesia,italy,japan,mexico,russia,saudi arabia,south africa,south korea,turkey|turkiye,united kingdom|uk,united states|usa|us,european union|eu",
   "finance"],
  ["Nigerian financial regulators",
   "central bank of nigeria|cbn,securities and exchange commission|sec,national insurance commission|naicom,national pension commission|pencom,federal inland revenue service|firs,financial reporting council|frc,nigeria deposit insurance corporation|ndic",
   "finance"],
  ["Types of bank account",
   "savings account|savings,current account|current|checking account|checking,fixed deposit|fixed deposit account|term deposit|fd,domiciliary account|dom account|dom,loan account,investment account",
   "finance"],
  ["Sectors of the Nigerian economy",
   "agriculture,oil and gas|petroleum,manufacturing,financial services|banking,telecommunications|telecom,real estate,construction,trade|retail,transportation,power|electricity|energy",
   "finance"],
  ["African development banks / institutions",
   "african development bank|afdb,african export import bank|afreximbank,east african development bank|eadb,development bank of southern africa|dbsa,ecowas bank|ebid,west african development bank|boad",
   "finance"],
];

// ═══════════════════════════════════════════════════════════════════════════
// FINANCE & BUSINESS — TIER 2   (medium pools, 4-7 answers)
// ═══════════════════════════════════════════════════════════════════════════
const F2: Cat[] = [
  ["G7 countries",
   "canada,france,germany,italy,japan,united kingdom|uk|britain|great britain,united states|usa|us",
   "finance"],
  ["BRICS countries",
   "brazil,russia,india,china,south africa",
   "finance"],
  ["Types of financial statement",
   "income statement|income|profit and loss|p&l|pnl,balance sheet|bs,cash flow statement|cash flow|statement of cash flows|cfs,statement of changes in equity|soce",
   "finance"],
  ["Major international financial institutions",
   "world bank|world bank group|wb,international monetary fund|imf,world trade organization|wto,african development bank|afdb,bank for international settlements|bis,international finance corporation|ifc",
   "finance"],
  ["Major global stock exchanges",
   "new york stock exchange|nyse,nasdaq,london stock exchange|lse,tokyo stock exchange|tse|jpx,shanghai stock exchange|sse,hong kong stock exchange|hkex,euronext,nigerian exchange group|ngx|nigerian stock exchange|nse",
   "finance"],
  ["Major global stock indices",
   "s&p 500|s and p 500|s&p500|sp500,dow jones|dow jones industrial average|djia,nasdaq composite|nasdaq 100,ftse 100|ftse|footsie,nikkei 225|nikkei,dax,cac 40|cac,ngx all share index|ngx asi|all share index|asi",
   "finance"],
  ["Types of economic system",
   "capitalism|market economy,socialism|socialist economy,mixed economy,command economy|planned economy,traditional economy",
   "finance"],
  ["Big 4 accounting firms",
   "deloitte,pwc|pricewaterhousecoopers|pricewaterhouse coopers,ernst & young|ey|ernst and young,kpmg",
   "finance"],
  ["Types of business entity",
   "sole proprietorship|sole trader,partnership,limited liability company|llc|ltd,public limited company|plc,cooperative|co-operative,corporation",
   "finance"],
  ["Bretton Woods institutions",
   "international monetary fund|imf,world bank|international bank for reconstruction and development|ibrd",
   "finance"],
  ["OPEC founding members",
   "iran,iraq,kuwait,saudi arabia,venezuela",
   "finance"],
  ["West African currencies",
   "naira|nigerian naira|ngn,cedi|ghanaian cedi|ghs,franc|cfa franc|west african franc|xof,dalasi|gambian dalasi|gmd,leone|sierra leonean leone|sll,liberian dollar|lrd,escudo|cape verdean escudo|cve",
   "finance"],
  ["Branches of economics",
   "microeconomics|micro,macroeconomics|macro,development economics,international economics,behavioural economics|behavioral economics,financial economics",
   "finance"],
  ["Market structure types",
   "perfect competition,monopoly,oligopoly,monopolistic competition,monopsony,duopoly",
   "finance"],
  ["Types of budget",
   "balanced budget|balanced,surplus budget|surplus,deficit budget|deficit,capital budget|capital,operational budget|operational|operating budget|operating|opex,zero based budget|zero based|zero-based budget|zbb,performance budget|performance,incremental budget|incremental",
   "finance"],
  ["Key financial ratios",
   "current ratio,quick ratio|acid test ratio,debt to equity ratio|d/e ratio,return on equity|roe,return on assets|roa,earnings per share|eps,price to earnings ratio|p/e ratio,gross profit margin|gpm,net profit margin|npm",
   "finance"],
  ["Types of trade finance instrument",
   "letter of credit|lc,bill of lading|b/l,documentary collection,bank guarantee|bg,standby letter of credit|sblc,invoice discounting,forfaiting,factoring",
   "finance"],
  ["Incoterms",
   "exw|ex works,fob|free on board,cif|cost insurance and freight,cip|carriage and insurance paid,dat|delivered at terminal,dap|delivered at place,ddp|delivered duty paid,fca|free carrier",
   "finance"],
  ["Nigerian fintech companies",
   "flutterwave,paystack,interswitch,kuda|kuda bank,opay,moniepoint|teamapt,cowrywise,piggyvest,carbon|one finance,paga,bankly",
   "finance"],
  ["Types of economic indicator",
   "gdp|gross domestic product,inflation|inflation rate|cpi|consumer price index,unemployment|unemployment rate,interest rate,exchange rate,trade balance|current account balance|current account,foreign reserves|reserves",
   "finance"],
];

// ═══════════════════════════════════════════════════════════════════════════
// FINANCE & BUSINESS — TIER 3   (small pools, rounds 7-10)
// ═══════════════════════════════════════════════════════════════════════════
const F3: Cat[] = [
  ["Types of bond",
   "government bond|government|sovereign bond|sovereign|gbond,corporate bond|corporate,municipal bond|municipal|muni,convertible bond|convertible,zero coupon bond|zero coupon|zero-coupon bond|zcb,eurobond|euro bond|euro,sukuk|islamic bond|islamic",
   "finance"],
  ["Central banks by country",
   "central bank of nigeria|cbn,federal reserve|fed|federal reserve system,european central bank|ecb,bank of england|boe,bank of japan|boj,peoples bank of china|pboc,reserve bank of india|rbi,south african reserve bank|sarb",
   "finance"],
  ["Nigerian capital market terms",
   "initial public offering|ipo,rights issue,bonus issue|scrip issue,dividend,market capitalisation|market cap|mcap,earnings per share|eps,price to earnings ratio|p/e ratio|pe ratio|p/e",
   "finance"],
  ["Types of risk in finance",
   "market risk|market|systematic risk|systematic,credit risk|credit|default risk|default,liquidity risk|liquidity,operational risk|operational|ops risk|ops,interest rate risk|interest rate|irr,currency risk|currency|exchange rate risk|exchange rate|fx risk|fx,reputational risk|reputational",
   "finance"],
  ["Monetary policy tools",
   "monetary policy rate|mpr|base rate,open market operations|omo,cash reserve ratio|crr,liquidity ratio|lr,quantitative easing|qe",
   "finance"],
  ["Types of derivative",
   "futures|futures contract,options|options contract,swaps|swap,forward|forward contract,warrant",
   "finance"],
  ["African stock exchanges",
   "nigerian exchange group|ngx,johannesburg stock exchange|jse,nairobi securities exchange|nse kenya|nse,ghana stock exchange|gse,casablanca stock exchange,egyptian exchange|egx,dar es salaam stock exchange|dse",
   "finance"],
  ["Types of pension scheme",
   "defined benefit|defined benefit scheme|db|final salary scheme|final salary,defined contribution|defined contribution scheme|dc|money purchase scheme|money purchase,contributory pension scheme|contributory|cps,non-contributory pension scheme|non-contributory",
   "finance"],
  ["IMF / World Bank programs",
   "extended fund facility|eff,poverty reduction and growth trust|prgt,international development association|ida,international finance corporation|ifc,multilateral investment guarantee agency|miga",
   "finance"],
  ["Founders of major tech / finance companies",
   "elon musk|elon,jeff bezos|bezos,mark zuckerberg|zuckerberg,bill gates|gates,steve jobs|jobs,larry page|page,jack ma|ma,herbert wigwe|wigwe,tony elumelu|elumelu",
   "finance"],
  ["Components of GDP",
   "consumption|private consumption|c,investment|gross investment|i,government spending|g,net exports|exports minus imports|nx",
   "finance"],
  ["Types of accounting",
   "financial accounting|financial,management accounting|management|managerial accounting|managerial,cost accounting|cost,tax accounting|tax,forensic accounting|forensic,auditing|audit",
   "finance"],
  ["Types of audit",
   "external audit|external|statutory audit|statutory,internal audit|internal,forensic audit|forensic,tax audit|tax|fiscal audit|fiscal,operational audit|operational|operations audit|operations,compliance audit|compliance,management audit|management|performance audit|performance,information systems audit|information systems|it audit|it|is audit|technology audit|technology",
   "finance"],
  ["Nigerian stock exchange sectors",
   "agriculture,financial services|banking,consumer goods,industrial goods|construction,natural resources|oil and gas,utilities,healthcare,ict|technology,real estate",
   "finance"],
];

// ---------------------------------------------------------------------------
// FLAT ARRAYS  — index is stable, scoring API uses CATS[idx]
// ---------------------------------------------------------------------------
export const CATS: [string, string][] = [
  ...GK1, ...GK2, ...GK3,
  ...F1,  ...F2,  ...F3,
].map(([name, answers]) => [name, answers]);

function buildPackIndex(): Record<string, number[]> {
  const all: Cat[] = [...GK1, ...GK2, ...GK3, ...F1, ...F2, ...F3];
  const idx: Record<string, number[]> = {};
  all.forEach(([, , pack], i) => {
    if (!idx[pack]) idx[pack] = [];
    idx[pack].push(i);
  });
  return idx;
}
export const PACK_INDEX = buildPackIndex();

const GK1_END = GK1.length;
const GK2_END = GK1.length + GK2.length;
const GK3_END = GK1.length + GK2.length + GK3.length;
const F1_END  = GK3_END + F1.length;
const F2_END  = F1_END  + F2.length;

export const DUR    = 20000;
export const GRACE  = 2500;
export const ROUNDS = 10;

export type AnswerStatus = "none" | "invalid" | "unique" | "dup";
export interface RoundAnswer { uid: string; name: string; text: string }
export interface RoundResult {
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
    .replace(/\s+/g, " ").trim()
    .replace(/^the\s+/, "")
    .replace(/[^a-z0-9 \u0027]/g, " ")
    .replace(/\s+/g, " ").trim()
    .replace(/[.!?]+$/, "").trim();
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
// pickRoundOrder — always easy→medium→small pool
// ---------------------------------------------------------------------------
export function pickRoundOrder(total: number = ROUNDS, selectedPacks: string[] = ["general"]): number[] {
  const useGeneral = selectedPacks.includes("general");
  const n1 = Math.round(total * 0.3);
  const n3 = Math.round(total * 0.3);
  const n2 = total - n1 - n3;

  const pick = (start: number, end: number, n: number): number[] =>
    shuffle(Array.from({ length: end - start }, (_, i) => start + i)).slice(0, Math.min(n, end - start));

  if (useGeneral && selectedPacks.length === 1) {
    return [...pick(0, GK1_END, n1), ...pick(GK1_END, GK2_END, n2), ...pick(GK2_END, GK3_END, n3)];
  }

  if (!useGeneral) {
    const fi = PACK_INDEX["finance"] ?? [];
    const f1i = fi.filter(i => i < F1_END);
    const f2i = fi.filter(i => i >= F1_END && i < F2_END);
    const f3i = fi.filter(i => i >= F2_END);
    return [
      ...shuffle(f1i).slice(0, Math.min(n1, f1i.length)),
      ...shuffle(f2i).slice(0, Math.min(n2, f2i.length)),
      ...shuffle(f3i).slice(0, Math.min(n3, f3i.length)),
    ];
  }

  // Mixed packs
  const all: number[] = [];
  selectedPacks.forEach(pid => (PACK_INDEX[pid] ?? []).forEach(i => { if (!all.includes(i)) all.push(i); }));
  return shuffle(all).slice(0, total);
}

// ---------------------------------------------------------------------------
// categoryPrompt
// ---------------------------------------------------------------------------
export function categoryPrompt(catName: string): string {
  const o: Record<string, string> = {
    "Days of the week": "Name one day of the week",
    "Months of the year": "Name one month of the year",
    "Months with 31 days": "Name a month with 31 days",
    "Continents": "Name one continent",
    "Oceans of the world": "Name one ocean of the world",
    "West African countries": "Name one West African country",
    "East African countries": "Name one East African country",
    "Southern African countries": "Name one Southern African country",
    "Countries in South America": "Name one country in South America",
    "Countries in Southeast Asia": "Name one country in Southeast Asia",
    "Countries starting with A": "Name one country starting with A",
    "Countries starting with B": "Name one country starting with B",
    "Countries starting with C": "Name one country starting with C",
    "Countries starting with S": "Name one country starting with S",
    "Countries starting with M": "Name one country starting with M",
    "Countries starting with G": "Name one country starting with G",
    "Nigerian states starting with K": "Name one Nigerian state starting with K",
    "Nigerian states starting with O": "Name one Nigerian state starting with O",
    "Nigerian states starting with A": "Name one Nigerian state starting with A",
    "Nigerian states starting with B": "Name one Nigerian state starting with B",
    "Nigerian states starting with E": "Name one Nigerian state starting with E",
    "Nigerian states starting with N": "Name one Nigerian state starting with N",
    "Nigerian states starting with C or D": "Name one Nigerian state starting with C or D",
    "Nigerian states starting with I or L": "Name one Nigerian state starting with I or L",
    "Nigerian states starting with S or R": "Name one Nigerian state starting with S or R",
    "Nigerian states starting with T, Y or Z": "Name one Nigerian state starting with T, Y or Z",
    "Planets of the solar system": "Name one planet of the solar system",
    "Colors of the rainbow": "Name one color of the rainbow",
    "Noble gases": "Name one noble gas",
    "Classes of vertebrates": "Name one class of vertebrates",
    "Parts of speech": "Name one part of speech",
    "Zodiac signs": "Name one zodiac sign",
    "Types of rock": "Name one type of rock",
    "Layers of the atmosphere": "Name one layer of the atmosphere",
    "First ten elements (periodic table)": "Name one of the first ten elements on the periodic table",
    "Organs of the human body": "Name one organ of the human body",
    "Types of blood vessel": "Name one type of blood vessel",
    "African mammals": "Name one African mammal",
    "Tropical fruits": "Name one tropical fruit",
    "Citrus fruits": "Name one citrus fruit",
    "Chess pieces": "Name one chess piece",
    "Popular car brands": "Name one popular car brand",
    "Roman numeral symbols": "Name one Roman numeral symbol",
    "Perfect squares under 50": "Name one perfect square under 50",
    "Prime numbers under 20": "Name one prime number under 20",
    "The Great Lakes": "Name one of the Great Lakes",
    "Hogwarts houses": "Name one Hogwarts house",
    "The Seven Dwarfs": "Name one of the Seven Dwarfs",
    "Members of the Beatles": "Name one member of the Beatles",
    "Big Six English football clubs": "Name one of the Big Six English football clubs",
    "Premier League clubs (traditional)": "Name one traditional Premier League club",
    "African countries starting with N": "Name one African country starting with N",
    "African countries starting with S": "Name one African country starting with S",
    "African countries starting with M": "Name one African country starting with M",
    "African countries starting with C": "Name one African country starting with C",
    "African countries starting with G": "Name one African country starting with G",
    "African countries starting with B": "Name one African country starting with B",
    "African countries starting with E": "Name one African country starting with E",
    "African countries starting with T": "Name one African country starting with T",
    "Types of triangle": "Name one type of triangle",
    "Four-sided shapes": "Name one four-sided shape",
    "Nigerian public holidays": "Name one Nigerian public holiday",
    "Nigerian dishes": "Name one Nigerian dish",
    "Types of musical instrument": "Name one type of musical instrument",
    "African musicians": "Name one African musician",
    "Nollywood actors": "Name one Nollywood actor",
    "Types of polygon": "Name one type of polygon",
    "Seasons of the year": "Name one season of the year",
    "Months with exactly 30 days": "Name a month with exactly 30 days",
    "Months starting with J": "Name a month that starts with J",
    "Months ending in -ber": "Name a month ending in -ber",
    "Layers of the Earth": "Name one layer of the Earth",
    "Nigerian geopolitical zones": "Name one Nigerian geopolitical zone",
    "Intercardinal directions": "Name one intercardinal direction",
    "Official languages of the United Nations": "Name one official language of the United Nations",
    "The five senses": "Name one of the five senses",
    "States of matter": "Name one state of matter",
    "Blood groups": "Name one blood group",
    "Chambers of the heart": "Name one chamber of the heart",
    "The Big Five of Africa": "Name one of the Big Five of Africa",
    "Big cats of the genus Panthera": "Name one big cat of the genus Panthera",
    "Great apes": "Name one great ape",
    "The basic tastes": "Name one of the basic tastes",
    "Types of cloud": "Name one type of cloud",
    "Planets with rings": "Name one planet with rings",
    "Terrestrial planets": "Name one terrestrial planet",
    "Types of chemical bond": "Name one type of chemical bond",
    "Parts of a plant": "Name one part of a plant",
    "Types of ecosystem": "Name one type of ecosystem",
    "Renewable energy sources": "Name one renewable energy source",
    "Suits in a deck of cards": "Name one suit in a deck of cards",
    "Medals at the Olympics": "Name one Olympic medal",
    "Cardinal directions": "Name one cardinal direction",
    "Branches of government": "Name one branch of government",
    "Simple tenses": "Name one simple tense",
    "Letter names of musical notes": "Name one letter used for a musical note",
    "Powers of 2 from 2 to 128": "Name one power of 2 between 2 and 128",
    "Metric units of length": "Name one metric unit of length",
    "The first five Greek letters": "Name one of the first five Greek letters",
    "NATO phonetic words for A to E": "Name one NATO phonetic word for the letters A to E",
    "Mobile networks in Nigeria": "Name one mobile network in Nigeria",
    "The three major Nigerian languages": "Name one of the three major Nigerian languages",
    "Branches of the Nigerian armed forces": "Name one branch of the Nigerian armed forces",
    "Colors of the Olympic rings": "Name one color of the Olympic rings",
    "Olympic summer sports": "Name one Olympic summer sport",
    "FIFA World Cup winning countries": "Name one FIFA World Cup winning country",
    "Types of triangle by angles": "Name one type of triangle by its angles",
    "Prime numbers between 20 and 50": "Name one prime number between 20 and 50",
    "Multiples of 7 up to 50": "Name one multiple of 7 up to 50",
    "Factors of 24": "Name one factor of 24",
    "Units of time shorter than a day": "Name one unit of time shorter than a day",
    "Types of angle": "Name one type of angle",
    "Ball sports": "Name one ball sport",
    "Indoor sports": "Name one indoor sport",
    "African capitals starting with A": "Name one African capital starting with A",
    "African capitals starting with K": "Name one African capital starting with K",
    "African capitals starting with L": "Name one African capital starting with L",
    "Famous scientists": "Name one famous scientist",
    "Wonders of the world (new)": "Name one of the new Seven Wonders of the World",
    "Types of government": "Name one type of government",
    "Nigerian universities": "Name one Nigerian university",
    "Things that come in pairs": "Name one thing that comes in pairs",
    "Secondary colors of paint": "Name one secondary color of paint",
    "Inventors and their inventions": "Name one famous inventor",
    "Primary colors of paint": "Name one primary color of paint",
    "Primary colors of light": "Name one primary color of light",
    "Colors of a traffic light": "Name one color of a traffic light",
    "Vowels": "Name one vowel",
    "Weekend days": "Name one day of the weekend",
    "Days of the week starting with T": "Name a day of the week starting with T",
    "Planets starting with M": "Name one planet starting with M",
    "Types of triangle by sides": "Name one type of triangle by its sides",
    "Even numbers from 1 to 10": "Name one even number from 1 to 10",
    "Odd numbers under 10": "Name one odd number under 10",
    "Colors of the Nigerian flag": "Name one color of the Nigerian flag",
    "Colors of the French flag": "Name one color of the French flag",
    "Colors of the Italian flag": "Name one color of the Italian flag",
    "Colors of the German flag": "Name one color of the German flag",
    "Colors of the US flag": "Name one color of the US flag",
    "Colors of the Jamaican flag": "Name one color of the Jamaican flag",
    "Colors of the Ghana flag": "Name one color of the Ghana flag",
    "Colors of the Kenyan flag": "Name one color of the Kenyan flag",
    "Colors of the South African flag": "Name one color of the South African flag",
    "Colors of the Rwandan flag": "Name one color of the Rwandan flag",
    "Colors of the Senegalese flag": "Name one color of the Senegalese flag",
    "Colors of the Cameroonian flag": "Name one color of the Cameroonian flag",
    "Hogwarts founders": "Name one founder of a Hogwarts house",
    "Bretton Woods institutions (original)": "Name one original Bretton Woods institution",
    "Organs that filter the blood": "Name one organ that filters the blood",
    // Finance
    "Major Nigerian commercial banks": "Name one major Nigerian commercial bank",
    "Types of tax": "Name one type of tax",
    "Types of financial market": "Name one type of financial market",
    "Types of insurance": "Name one type of insurance",
    "Types of financial instrument": "Name one type of financial instrument",
    "G20 member countries": "Name one G20 member country",
    "Nigerian financial regulators": "Name one Nigerian financial regulator",
    "Types of bank account": "Name one type of bank account",
    "Sectors of the Nigerian economy": "Name one sector of the Nigerian economy",
    "African development banks / institutions": "Name one African development bank or institution",
    "Types of audit": "Name one type of audit",
    "G7 countries": "Name one G7 country",
    "BRICS countries": "Name one BRICS country",
    "Types of financial statement": "Name one type of financial statement",
    "Major international financial institutions": "Name one major international financial institution",
    "Major global stock exchanges": "Name one major global stock exchange",
    "Major global stock indices": "Name one major global stock index",
    "Types of economic system": "Name one type of economic system",
    "Big 4 accounting firms": "Name one of the Big 4 accounting firms",
    "Types of business entity": "Name one type of business entity",
    "Bretton Woods institutions": "Name one Bretton Woods institution",
    "OPEC founding members": "Name one OPEC founding member",
    "West African currencies": "Name one West African currency",
    "Branches of economics": "Name one branch of economics",
    "Market structure types": "Name one type of market structure",
    "Types of budget": "Name one type of budget",
    "Key financial ratios": "Name one key financial ratio",
    "Types of trade finance instrument": "Name one trade finance instrument",
    "Incoterms": "Name one Incoterm",
    "Nigerian fintech companies": "Name one Nigerian fintech company",
    "Types of economic indicator": "Name one type of economic indicator",
    "Types of bond": "Name one type of bond",
    "Central banks by country": "Name one central bank",
    "Nigerian capital market terms": "Name one Nigerian capital market term",
    "Types of risk in finance": "Name one type of financial risk",
    "Monetary policy tools": "Name one monetary policy tool",
    "Types of derivative": "Name one type of derivative",
    "African stock exchanges": "Name one African stock exchange",
    "Types of pension scheme": "Name one type of pension scheme",
    "IMF / World Bank programs": "Name one IMF or World Bank program",
    "Founders of major tech / finance companies": "Name one founder of a major tech or finance company",
    "Components of GDP": "Name one component of GDP",
    "Types of accounting": "Name one type of accounting",
    "Nigerian stock exchange sectors": "Name one sector of the Nigerian Stock Exchange",
  };
  return o[catName] ?? `Name one: ${catName}`;
}
