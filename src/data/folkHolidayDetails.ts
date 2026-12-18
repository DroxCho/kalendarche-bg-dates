interface FolkHolidayInfo {
  description: string;
  descriptionEn: string;
  sourcePath: string;
}

// Original summaries of articles by the Institute of Ethnology and Folklore Studies.
// Match by the existing holiday name; dates remain owned by bulgarianHolidays.ts.
const sourceBase = 'https://balgarskaetnografia.com/praznici-i-obichai/kalendarni-praznici-i-obichai/';

export const folkHolidayDetails: Record<string, FolkHolidayInfo> = {
  'Сурва (Сурвакане)': {
    description: 'Сурваки е новогодишен празник с благословии за здраве, плодородие и благополучие. Децата сурвакат с украсена дрянова клонка, а домакините ги даряват. Дрянът в обреда символизира жизненост и устойчивост.\n\nНа семейната трапеза се поднасят обредна пита и баница с късмети. Украсата на сурвачките и наричанията се различават по области и се предават между поколенията.',
    descriptionEn: 'Survaki welcomes the New Year with blessings for health, fertility and prosperity. Children gently tap people with decorated dogwood twigs and receive gifts. Dogwood symbolises vitality and resilience.\n\nFamilies prepare ritual bread and banitsa with fortune tokens. Decorations and spoken blessings vary by region and are passed down through generations.',
    sourcePath: 'nova-godina-survaki-vasilovden-1-januray.html',
  },
  'Йордановден (Водици) - народни обичаи': {
    description: 'Водици съчетава християнския водосвет с народни обреди за здраве и плодородие. Свещеникът хвърля кръст във водата, а участниците се надпреварват да го извадят. Според поверието намерилият кръста ще бъде здрав през годината.\n\nВ традиционната обредност се измиват домашни икони и земеделски сечива. По студа и времето на празника се правят народни предсказания за бъдещата реколта — това са вярвания, а не научни прогнози.',
    descriptionEn: 'Epiphany combines the blessing of water with folk rituals for health and fertility. A priest casts a cross into water and participants compete to retrieve it. Folk belief promises good health to the finder.\n\nHousehold icons and farming tools are ritually washed. Traditional predictions about the harvest are made from the weather; these are beliefs, not scientific forecasts.',
    sourcePath: 'bogoyavlenie-jordanovden-voditsi-6-january.html',
  },
  'Бабинден': {
    description: 'Бабинден почита жените, които помагат при раждането, както и майките и малките деца. В традиционното село „бабата“ изпълнява ролята на акушерка и получава благодарност за грижите си.\n\nМайките носят вода, сапун и кърпа и обредно поливат ръцете на бабата. Следват дарове, обща трапеза, песни и веселие. В различните области са познати и шествия с ритуално къпане на бабата.',
    descriptionEn: 'Babinden honours women who assist at births, mothers and young children. In the traditional village, the “baba” acted as a midwife and received thanks for her care.\n\nMothers bring water, soap and a towel and ritually pour water over the midwife’s hands. Gifts, a shared meal, songs and festivities follow. Some regions also have processions and ritual bathing of the midwife.',
    sourcePath: 'babinden.html',
  },
  'Трифоновден - празник на лозарите': {
    description: 'Трифон Зарезан е празник на лозарите, винарите и градинарите. Главният обичай е обредното зарязване на лозите с благословия за много грозде и добра стопанска година.\n\nЛозарите отрязват няколко пръчки, поливат лозата с вино и свиват венци. След това се събират на обща трапеза и избират „цар на лозята“. Празникът се отбелязва на 1 февруари, а много общности пазят и честването на 14 февруари по стар стил.',
    descriptionEn: 'Trifon Zarezan celebrates vine growers, winemakers and gardeners. Its central custom is ritual vine pruning accompanied by blessings for abundant grapes and a fruitful year.\n\nGrowers cut vine shoots, pour wine over the vines and make wreaths. A communal meal follows and a “king of the vineyards” is chosen. The feast is on 1 February; many communities also celebrate on 14 February according to the old calendar.',
    sourcePath: 'trifon-zarezan.html',
  },
  'Ден на виното и любовта': {
    description: 'На 14 февруари в съвременна България се срещат две празнични традиции: Трифон Зарезан по стар стил и Денят на влюбените. Първата е свързана с лозарството, а втората — с размяната на картички, цветя и подаръци.\n\nПразникът на св. Валентин не е древен български народен обичай, а по-ново културно влияние. Двете чествания могат да се съчетаят, но имат различен произход.',
    descriptionEn: 'On 14 February, modern Bulgaria brings together two traditions: Trifon Zarezan by the old calendar and Valentine’s Day. One celebrates viticulture; the other involves cards, flowers and gifts.\n\nValentine’s Day is a more recent cultural influence, not an ancient Bulgarian folk custom. The celebrations may be combined, but have different origins.',
    sourcePath: 'sveti-valentin.html',
  },
  'Сирни Заговезни': {
    description: 'Сирни Заговезни е известен и като Прошка. По-младите посещават родителите и кумовете си, целуват им ръка и искат прошка. Семейното помирение предхожда началото на Великия пост.\n\nНа трапезата има баница със сирене, яйца и бяла халва. При „хамкането“ парче халва или яйце се окачва на конец, а децата се опитват да го захапят без ръце. В много селища се палят обредни огньове, свързани с пречистването и прехода към пролетта.',
    descriptionEn: 'Sirni Zagovezni is also called Forgiveness Sunday. Younger people visit parents and godparents, kiss their hands and ask forgiveness. Family reconciliation precedes the start of Great Lent.\n\nThe meal includes cheese banitsa, eggs and white halva. In “hamkane”, children try to catch halva or an egg hanging on a thread without using their hands. Ritual bonfires symbolise purification and the transition to spring.',
    sourcePath: 'sirni-zagovezni-proshki.html',
  },
  'Месни Заговезни': {
    description: 'Месни Заговезни предхожда Сирни Заговезни с една седмица и бележи последния ден за месна храна преди Великия пост. Следва Сирната седмица, през която на трапезата остават млечни продукти и яйца.\n\nТова е част от зимно-пролетния празничен преход. Семейните събирания и постепенното заговяване подготвят общността за периода на пост и за великденския цикъл.',
    descriptionEn: 'Meatfare Sunday comes one week before Forgiveness Sunday and marks the last day for eating meat before Great Lent. Cheese Week follows, when dairy products and eggs remain on the table.\n\nIt belongs to the winter-to-spring festive transition. Family gatherings and the gradual change of diet prepare the community for Lent and the Easter cycle.',
    sourcePath: 'sirni-zagovezni-proshki.html',
  },
  'Тодоровден - празник на конете': {
    description: 'Тодоровден е наричан Конски Великден и се отбелязва в първата събота на Великия пост. Св. Тодор е почитан като покровител на конете; празничните обреди са за здравето на животните и стопаните.\n\nНай-познатият обичай са кушиите — надбягвания с коне. Жените приготвят обредни хлябове, понякога във форма на конче или подкова. Конете се сресват и украсяват, а победителят получава почит от общността.',
    descriptionEn: 'Todorovden, also called Horse Easter, is celebrated on the first Saturday of Great Lent. St Theodore is honoured as protector of horses; rituals express wishes for the health of animals and owners.\n\nThe best-known custom is “kushii”, or horse racing. Women prepare ritual breads, sometimes shaped like horses or horseshoes. Horses are groomed and decorated, and the winner is honoured by the community.',
    sourcePath: 'todorovden.html',
  },
  'Баба Марта': {
    description: 'Баба Марта олицетворява променливия март и прехода от зимата към пролетта. С мартениците хората си пожелават здраве, жизненост и добра година. Белият и червеният конец са разпознаваемият знак на празника.\n\nМартеници се подаряват на близки и се връзват на хора, животни и плодни дървета. Обичаите за свалянето им са различни — например при първи щъркел или цъфнало дърво. Легендите за сърдитата или усмихната Марта обясняват промените във времето като народно поверие.',
    descriptionEn: 'Baba Marta personifies changeable March and the transition from winter to spring. Martenitsi convey wishes for health, vitality and a good year. Their white and red threads are the holiday’s familiar symbol.\n\nThey are given to loved ones and tied to people, animals and fruit trees. Customs for removing them vary, including the first stork or blossoming tree. Stories of a smiling or angry Marta explain the weather through folk belief.',
    sourcePath: '1-vi-mart.html',
  },
  'Благовещение - празник на майчинството': {
    description: 'В народната традиция Благовещение е Благовец — денят на благата вест и на очакваното идване на пролетта. Според поверията се завръщат лястовиците и кукувиците, а природата се пробужда.\n\nПриготвят се риба, хляб с мед и първите зелени растения за храна. Познати са пролетно почистване и обредно прогонване на змии с шум и огън. Това са исторически обичаи и вярвания, а не препоръки за отношение към животните.',
    descriptionEn: 'In folk tradition, the Annunciation is Blagovets, a day of good news and the expected arrival of spring. Beliefs describe the return of swallows and cuckoos and the awakening of nature.\n\nFish, bread with honey and the first spring greens are prepared. Spring cleaning and symbolic snake-chasing with noise and fire are also recorded. These are historical customs, not recommendations for treating wildlife.',
    sourcePath: 'blagoveshtenie.html',
  },
  'Лазаровден': {
    description: 'Лазаровден е в съботата преди Цветница и съчетава паметта за възкресения Лазар с празнуването на пролетното обновление. Лазаруването е момински обичай, който в традиционното общество отбелязва прехода към зрелостта.\n\nЛазарки в празнични носии обикалят домовете, пеят за здраве и берекет и получават яйца, краваи и други дарове. В някои области следва „кумичене“ — избор на кумица чрез пускане на венци по вода. Песните и премяната имат местни особености.',
    descriptionEn: 'Lazarovden falls on the Saturday before Palm Sunday and combines the memory of Lazarus with spring renewal. In traditional society, girls’ “lazaruvane” marked a passage towards adulthood.\n\nGirls in festive dress visit homes, sing blessings for health and prosperity and receive eggs, breads and other gifts. Some regions follow with “kumichene”, choosing a leader by floating wreaths downstream. Songs and costumes vary locally.',
    sourcePath: 'lazarovden.html',
  },
  'Гергьовден - празник на овчарите': {
    description: 'Гергьовден е един от най-големите пролетни празници и традиционно поставя начало на активния стопански сезон. Св. Георги е почитан като закрилник на стадата, а зеленина и вода участват в обредите за здраве и плодородие.\n\nДомове и животни се кичат със зелени клонки. Приготвят се обредни хлябове, а на общата трапеза има агнешко. Познати са люлеене на люлки под зелено дърво и наричания за здраве и добър живот.',
    descriptionEn: 'Gergyovden is a major spring holiday traditionally opening the active farming season. St George protects flocks, while greenery and water feature in rituals for health and fertility.\n\nHomes and animals are decorated with green branches. Ritual breads are baked and lamb is served at shared meals. Swinging beneath a green tree and spoken wishes for health and a good life are also traditional.',
    sourcePath: 'gergyovden.html',
  },
  'Русалска неделя': {
    description: '„Русалска неделя“ означава празничен период, наричан и Русалска седмица, а не само един неделен ден. В народните вярвания той се свързва с русалии — свръхестествени сили, които могат да причинят болест.\n\nЗа предпазване хората носят силно ароматни билки и спазват местни забрани за работа. Познати са обреди и игри на русалийски дружини. Разказите за лекуване са част от историческата народна култура и не заменят медицинска помощ.',
    descriptionEn: '“Rusal Week” describes a festive period, not simply one Sunday. Folk beliefs associate it with rusalii, supernatural beings thought to cause illness.\n\nPeople carried strongly scented herbs and observed local restrictions on work. Rituals and dances of rusalii groups are also recorded. Traditional healing stories belong to historical folk culture and are not a substitute for medical care.',
    sourcePath: '2019-05-29-06-21-10.html',
  },
  'Константин и Елена - нестинарски игри': {
    description: 'Нестинарството е характерна за Странджа обредна традиция, свързана с почитта към св. Константин и Елена. Огънят, музиката и иконите участват в общностно преживяване с дълбоко религиозно и фолклорно значение.\n\nНестинарите играят върху жарава в рамките на установен обред. Това не е обикновено зрелище или занимание за неподготвени участници. Традицията има местни особености и различни календарни чествания.',
    descriptionEn: 'Nestinarstvo is a ritual tradition of the Strandzha region associated with Saints Constantine and Helen. Fire, music and icons form a communal experience with religious and folkloric significance.\n\nNestinari dance on embers within an established ritual. It is not an activity for untrained participants. Local traditions and calendar observances vary.',
    sourcePath: 'nestinarstvo.html',
  },
  'Еньовден - билки и магии': {
    description: 'Еньовден е летен празник, свързан в народните представи със слънцето, водата и билките. Според поверието слънцето „играе“ на изгрев, а набраните около празника растения имат особена сила.\n\nСъбират се билки и се вият венци; в някои области се изпълнява „Еньова буля“ и напяване на китки. Обредите изразяват пожелания за здраве и плодородие. Вярванията за лечебна сила са етнографски сведения, не медицински съвет.',
    descriptionEn: 'Enyovden is a summer holiday associated in folk belief with the sun, water and herbs. The sun is said to “dance” at sunrise and plants gathered around the feast to have special powers.\n\nHerbs are collected and wreaths woven; some regions perform “Enyova bulya” and sing over posies. These rituals express wishes for health and fertility. Beliefs about healing powers are ethnographic information, not medical advice.',
    sourcePath: 'enyovden.html',
  },
  'Петровден - празник на рибарите': {
    description: 'Петровден почита апостолите Петър и Павел и попада в периода на усилена жътва. В народния календар обредите са свързани с опазването на реколтата от огън, градушка и други летни стихии.\n\nЖените пекат обредни хлябове и раздават ранни ябълки „петровки“ за помен. В някои селища има сборове и общи трапези. Обичаите варират по области; покровителството на рибарите и моряците е особено свързано и с Никулден.',
    descriptionEn: 'Petrovden honours Apostles Peter and Paul during the busy harvest season. Folk rituals focus on protecting crops from fire, hail and other summer hazards.\n\nWomen bake ritual breads and distribute early “petrovki” apples in remembrance of the dead. Some settlements hold fairs and communal meals. Customs vary by region; fishermen and sailors are also especially associated with St Nicholas’s Day.',
    sourcePath: '2019-05-29-09-17-32.html',
  },
  'Илинден - празник на жътвата': {
    description: 'В народните представи св. Илия владее небето, гръмотевиците и светкавиците. Илинден е летен празник, чиито обреди изразяват стремежа да се опазят нивите и домовете от пожари и природни стихии.\n\nПриготвят се обредни хлябове и курбан, а на много места се организират селски сборове с обща трапеза. Народните разкази за „обръщане на водите“ са поверия; безопасността край водата зависи от реалните условия.',
    descriptionEn: 'In folk imagery, St Elijah rules the sky, thunder and lightning. Ilinden is a summer holiday whose rituals express the wish to protect fields and homes from fire and natural hazards.\n\nRitual breads and communal offerings are prepared, and many villages hold gatherings with shared meals. Stories about waters “turning” are beliefs; water safety depends on actual conditions.',
    sourcePath: '2019-05-29-07-55-41.html',
  },
  'Голяма Богородица - празник на билките': {
    description: 'Голяма Богородица е сред най-почитаните празници на Божията майка, възприемана в народната култура като закрилница на семейството и майчинството. Често се провеждат храмови празници и поклонения в манастири.\n\nЖените раздават богородични пити за здраве. От новото жито се приготвят обредни хлябове, а на трапезата има сезонни плодове. Празникът е свързан и с края на жътвата и надеждата за следващата реколта.',
    descriptionEn: 'The Dormition is a deeply revered feast of the Mother of God, seen in folk culture as protector of family life and motherhood. Church festivals and monastery pilgrimages are common.\n\nWomen share special breads with wishes for health. Ritual loaves are made from the new wheat, and seasonal fruit is served. The feast also relates to the end of harvest and hopes for the next crop.',
    sourcePath: 'golyama-bogoroditsa.html',
  },
  'Симеоновден - начало на есента': {
    description: 'Есенният Симеоновден бележи началото на новата земеделска година — есенната оран и сеитба. Там, където се сее по-късно, на празника се извършва символично първо засяване.\n\nОбредите са насочени към плодородието и добрата реколта. Според народната забрана не се дават назаем жито, брашно, огън и пари, за да не се „изнесе“ берекетът от дома. В някои области се гадае и по първия посетител.',
    descriptionEn: 'Autumn Simeonovden marks the start of a new farming year, with autumn ploughing and sowing. Where sowing begins later, a symbolic first sowing takes place on the holiday.\n\nRituals seek fertility and a good harvest. Folk custom forbids lending grain, flour, fire or money so that prosperity is not “carried out” of the home. Some regions also read omens from the first visitor.',
    sourcePath: 'simeonovden.html',
  },
  'Кръстовден - край на лятото': {
    description: 'Кръстовден съчетава почитта към Христовия кръст с есенния преход в народния календар. За земеделската общност той е един от дните, свързани с подготовката за новия посев.\n\nНа Кръстовден или Симеоновден се благославят семената и започва сеитбата на зимни житни култури. Местните обичаи отразяват надеждата за плодородие и защитата на дома и стопанството.',
    descriptionEn: 'Holy Cross Day combines veneration of Christ’s cross with the autumn transition in the folk calendar. Farming communities associate it with preparations for the next sowing season.\n\nOn Holy Cross Day or Simeonovden, seeds are blessed and winter grain sowing begins. Local customs express hopes for fertility and protection of home and livelihood.',
    sourcePath: '2019-05-29-09-09-25.html',
  },
  'Петковден - празник на жените': {
    description: 'Св. Петка е силно почитана в българската народна култура. Петковден е време за семейно-родови празници, служби и оброци, които събират близките около обща трапеза.\n\nМеси се голяма погача, посветена на светицата; домът и хлябът се благославят. Традиционната трапеза включва курбан чорба, сарми и прясно изпечен хляб. Разказите за забрани за женска работа са част от старите вярвания.',
    descriptionEn: 'St Petka is deeply revered in Bulgarian folk culture. Petkovden is a time for family patron celebrations and offerings that bring relatives together around a shared meal.\n\nA large loaf is dedicated to the saint, and the home and bread are blessed. Traditional dishes include soup, stuffed leaves and fresh bread. Restrictions on women’s work belong to historical folk beliefs.',
    sourcePath: 'petkovden.html',
  },
  'Димитровден - край на земеделската година': {
    description: 'Димитровден се възприема като начало на зимата и край на активната стопанска половина на годината. Народният календар го противопоставя на Гергьовден, който „води“ лятото.\n\nПразникът е повод за семейни и общоселски събирания, храмови празници и служби. Правят се народни гадания за зимното време, здравето и имотността. Тези предсказания отразяват традиционния светоглед, а не научна метеорология.',
    descriptionEn: 'Dimitrovden is seen as the start of winter and the end of the active farming half of the year. The folk calendar contrasts it with Gergyovden, which “brings” summer.\n\nFamilies and villages gather for patron celebrations and church feasts. Traditional divinations concern winter weather, health and prosperity; they reflect folk worldview rather than scientific meteorology.',
    sourcePath: 'dimitrovden.html',
  },
  'Архангеловден - празник на пастирите': {
    description: 'Архангеловден е голям есенен празник. В народната вяра архангел Михаил е свързан с душите на покойниците, а обредите съчетават почит към светеца и пожелания за здраве на живите.\n\nВ много селища се организират сборове и гостувания на именници. Приготвят се курбан и обредни хлябове, наричани „Рангелово блюдо“ или „Рангелов ляп“. Свързаната с празника Архангелова задушница е отделен ден за помен.',
    descriptionEn: 'Archangel Michael’s Day is a major autumn feast. Folk belief connects Michael with the souls of the dead, while rituals honour him and express wishes for the health of the living.\n\nVillages hold gatherings and visits to name-day celebrants. Offerings and ritual breads called “Rangelovo blyudo” or “Rangelov lyap” are prepared. The associated All Souls’ Saturday is a separate day of remembrance.',
    sourcePath: 'arhangelovden.html',
  },
  'Андреевден - мечкинден': {
    description: 'Андреевден е познат и като Мечкинден. Народни легенди свързват св. Андрей с укротяването на мечка, а празничните обреди са насочени към плодородието и предпазването на хората и животните.\n\nВарят се царевица, жито, боб, леща и други зърна, които се споделят на трапезата. В някои области част от тях символично се поднася на мечката с наричане. Обичаят отразява старото отношение към силата на дивото животно.',
    descriptionEn: 'St Andrew’s Day is also called Bear’s Day. Folk legends associate Andrew with taming a bear, while rituals seek fertility and protection for people and livestock.\n\nCorn, wheat, beans, lentils and other grains are boiled and shared. In some regions, a portion is symbolically offered to the bear with a spoken blessing, reflecting traditional respect for the wild animal’s strength.',
    sourcePath: 'andreevden.html',
  },
  'Никулден - празник на моряците': {
    description: 'Св. Николай е почитан като покровител на моряците и рибарите и господар на водните пространства. Народните легенди разказват как спасява кораби и хора от морските бури.\n\nНай-разпознаваемото ястие е шаранът, често приготвен като рибник. Месят се обредни хлябове с украса, напомняща вълни или кораб, и се гостува на именниците. Празничната трапеза събира семейството и близките.',
    descriptionEn: 'St Nicholas is honoured as patron of sailors and fishermen and ruler of waters. Folk legends tell how he rescues ships and people from sea storms.\n\nCarp is the signature dish, often prepared as “ribnik”. Ritual breads may be decorated with waves or a ship, and name-day celebrants receive visitors. The festive meal brings family and friends together.',
    sourcePath: 'nikulden.html',
  },
  'Игнажден - начало на Коледните празници': {
    description: 'Игнажден е наричан Млада година и Полазовден. Най-характерният обичай е „полазването“: според поверието качествата и късметът на първия гост предвещават каква ще бъде годината за дома.\n\nПолазникът разравя огъня и благославя за многобройна челяд и добитък. Приготвят се постни ястия и обредни хлябове. От този период започва и подготовката на коледарските дружини за празничната нощ.',
    descriptionEn: 'Ignazhden is also called Young Year and Polazovden. Its defining custom is “polazvane”: the character and luck of the first visitor are believed to foretell the household’s coming year.\n\nThe visitor stirs the hearth and blesses the family and livestock. Meat-free dishes and ritual breads are prepared. Christmas carolling groups also begin their preparations around this time.',
    sourcePath: 'ignazhden.html',
  },
  'Коледуване': {
    description: 'Коледуването е обичай с обредни песни и благословии за здраве, плодородие и щастлив живот. В традицията коледарските дружини се подготвят предварително под ръководството на опитен водач — станеник.\n\nОбиколката е през нощта срещу Коледа, от полунощ до сутринта. Коледарите посещават домовете, а стопаните ги даряват с краваи и храна. Песните се подбират според дома и хората, на които се пее.',
    descriptionEn: 'Christmas carolling combines ritual songs with blessings for health, fertility and a happy life. Traditional groups prepare under an experienced leader, called a “stanenik”.\n\nThey visit homes from midnight until Christmas morning. Hosts give them ritual breads and food. Songs are chosen to suit the household and the people being honoured.',
    sourcePath: 'koleda-25-december.html',
  },
  'Коледа - народни обичаи': {
    description: 'В българската традиция Коледа съчетава честването на Рождество Христово с обреди за ново начало и благополучие. Празничният цикъл включва домашната трапеза, благословиите и посещенията на коледарите.\n\nКоледарите носят празнични премени и украсени калпаци, пеят за здраве и берекет и получават дарове. Обредното слово има особено място в народната представа за добра и плодородна година.',
    descriptionEn: 'Bulgarian Christmas combines the Nativity with rituals for a new beginning and prosperity. The festive cycle includes family meals, blessings and visits by carollers.\n\nCarollers wear festive clothing and decorated hats, sing for health and abundance and receive gifts. Ritual words hold a special place in folk hopes for a good and fruitful year.',
    sourcePath: 'koleda-25-december.html',
  },
};

export function getFolkHolidayDetails(name: string) {
  const details = folkHolidayDetails[name];
  return details ? { ...details, sourceUrl: `${sourceBase}${details.sourcePath}` } : undefined;
}