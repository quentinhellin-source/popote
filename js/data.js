/* Popote – données : rayons, dictionnaire ingrédients EN→FR, cuisines, unités */
'use strict';

/* Rayons par défaut, dans l'ordre d'un parcours type Colruyt (modifiable dans Réglages) */
const DEFAULT_AISLES = [
  { id: 'pates',    name: 'Pâtes, riz & sauces',          emoji: '🍝' },
  { id: 'conserve', name: 'Conserves, soupes & bouillons', emoji: '🥫' },
  { id: 'monde',    name: 'Cuisine du monde',             emoji: '🥢' },
  { id: 'condi',    name: 'Huiles, vinaigres & condiments', emoji: '🫒' },
  { id: 'epices',   name: 'Épices & herbes sèches',       emoji: '🧂' },
  { id: 'patiss',   name: 'Farine, sucre & pâtisserie',   emoji: '🧁' },
  { id: 'apero',    name: 'Fruits secs & apéro',          emoji: '🥜' },
  { id: 'petitdej', name: 'Petit-déj & biscuits',         emoji: '🥣' },
  { id: 'boisson',  name: 'Boissons',                     emoji: '🧃' },
  { id: 'maison',   name: 'Hygiène & maison',             emoji: '🧽' },
  { id: 'boul',     name: 'Boulangerie',                  emoji: '🥖' },
  { id: 'leg',      name: 'Fruits & légumes',             emoji: '🥦' },
  { id: 'viande',   name: 'Boucherie & volaille',         emoji: '🥩' },
  { id: 'poisson',  name: 'Poissonnerie',                 emoji: '🐟' },
  { id: 'charc',    name: 'Charcuterie & traiteur',       emoji: '🥓' },
  { id: 'fromage',  name: 'Fromages',                     emoji: '🧀' },
  { id: 'cremerie', name: 'Crèmerie & œufs',              emoji: '🥛' },
  { id: 'surg',     name: 'Surgelés',                     emoji: '🧊' },
  { id: 'divers',   name: 'Divers',                       emoji: '🛒' }
];

/* Dictionnaire : "clés anglaises (alias séparés par ,)|nom français|rayon|emoji" */
const ING_RAW = `
onion,onions,brown onion,white onion,yellow onion|oignon|leg|🧅
red onion,red onions|oignon rouge|leg|🧅
spring onions,spring onion,scallions,scallion,green onions,green onion|oignons nouveaux|leg|🧅
shallots,shallot|échalote|leg|🧅
garlic,garlic clove,garlic cloves,cloves of garlic,minced garlic|ail|leg|🧄
ginger,fresh ginger,ginger root|gingembre|leg|🫚
carrots,carrot|carotte|leg|🥕
potatoes,potato,new potatoes,baby potatoes,floury potatoes,waxy potatoes,maris piper potatoes|pommes de terre|leg|🥔
sweet potatoes,sweet potato|patate douce|leg|🍠
tomatoes,tomato,ripe tomatoes,vine tomatoes,beef tomatoes|tomates|leg|🍅
cherry tomatoes|tomates cerises|leg|🍅
plum tomatoes|tomates allongées|leg|🍅
lemon,lemons|citron|leg|🍋
lime,limes|citron vert|leg|🍋
lemon juice|jus de citron|leg|🍋
lime juice|jus de citron vert|leg|🍋
lemon zest|zeste de citron|leg|🍋
orange,oranges|orange|leg|🍊
orange zest|zeste d'orange|leg|🍊
apple,apples,bramley apples,granny smith|pomme|leg|🍎
banana,bananas|banane|leg|🍌
avocado,avocados|avocat|leg|🥑
cucumber|concombre|leg|🥒
courgette,courgettes,zucchini|courgette|leg|🥒
aubergine,aubergines,eggplant|aubergine|leg|🍆
red pepper,red peppers,green pepper,yellow pepper,bell pepper,red bell pepper,green bell pepper,peppers,orange pepper,yellow bell pepper|poivron|leg|🫑
chilli,chili,chillies,green chilli,red chilli,red chili,green chili,jalapeno,birds eye chilli,scotch bonnet,chili pepper|piment frais|leg|🌶️
mushrooms,mushroom,chestnut mushroom,button mushrooms,shiitake mushrooms,wild mushrooms|champignons|leg|🍄
spinach,baby spinach|épinards|leg|🥬
lettuce,iceberg lettuce,little gem lettuce,romaine lettuce|laitue|leg|🥬
cabbage,white cabbage,savoy cabbage|chou|leg|🥬
red cabbage|chou rouge|leg|🥬
broccoli|brocoli|leg|🥦
cauliflower|chou-fleur|leg|🥦
celery|céleri|leg|🥬
celeriac|céleri-rave|leg|🥔
leek,leeks|poireau|leg|🥬
green beans|haricots verts|leg|🫛
asparagus|asperges|leg|🥬
parsley,flat leaf parsley,fresh parsley,curly parsley|persil|leg|🌿
coriander,cilantro,fresh coriander,coriander leaves|coriandre fraîche|leg|🌿
basil,basil leaves,fresh basil|basilic|leg|🌿
mint,fresh mint,mint leaves|menthe|leg|🌿
dill|aneth|leg|🌿
chives|ciboulette|leg|🌿
tarragon|estragon|leg|🌿
fennel,fennel bulb|fenouil|leg|🥬
beetroot,beets|betterave|leg|🥬
pumpkin|potiron|leg|🎃
butternut squash,squash|courge butternut|leg|🎃
kale|chou kale|leg|🥬
pak choi,bok choy|pak-choï|leg|🥬
beansprouts,bean sprouts|pousses de soja|leg|🌱
radishes,radish|radis|leg|🥬
strawberries|fraises|leg|🍓
raspberries|framboises|leg|🍓
blueberries|myrtilles|leg|🫐
blackberries|mûres|leg|🫐
mango|mangue|leg|🥭
pineapple|ananas|leg|🍍
pear,pears|poire|leg|🍐
peach,peaches|pêche|leg|🍑
cherries|cerises|leg|🍒
grapes|raisin|leg|🍇
rhubarb|rhubarbe|leg|🥬
figs|figues|leg|🍇
watercress|cresson|leg|🥬
rocket,arugula|roquette|leg|🥬
lemongrass,lemon grass|citronnelle|leg|🌿
turnip,turnips|navet|leg|🥔
parsnip,parsnips|panais|leg|🥕
artichoke|artichaut|leg|🥬
okra|gombo|leg|🥬
plantain|banane plantain|leg|🍌
coconut|noix de coco|leg|🥥
mixed salad,salad leaves,salad|salade|leg|🥗
kiwi|kiwi|leg|🥝
melon|melon|leg|🍈
passion fruit|fruit de la passion|leg|🍈
pomegranate|grenade|leg|🍎
cranberries|canneberges|leg|🍒
corn on the cob|épi de maïs|leg|🌽
chicken,chicken pieces|poulet|viande|🍗
chicken breast,chicken breasts,chicken fillets,chicken breast fillets|blancs de poulet|viande|🍗
chicken thighs,chicken thigh,chicken legs,chicken drumsticks,chicken leg|cuisses de poulet|viande|🍗
chicken wings|ailes de poulet|viande|🍗
whole chicken|poulet entier|viande|🍗
chicken livers|foies de volaille|viande|🍗
beef,beef steak|bœuf|viande|🥩
minced beef,ground beef,beef mince,mince,lean minced beef|haché de bœuf|viande|🥩
beef brisket,brisket|poitrine de bœuf|viande|🥩
stewing beef,beef stewing meat,braising steak,chuck steak,beef chuck|bœuf à braiser|viande|🥩
beef fillet,fillet steak|filet de bœuf|viande|🥩
sirloin steak,steak,rump steak,ribeye steak,rib eye steak,flank steak|steak|viande|🥩
oxtail|queue de bœuf|viande|🥩
pork|porc|viande|🐖
pork chops,pork chop|côtes de porc|viande|🐖
pork belly|poitrine de porc|viande|🐖
pork shoulder|épaule de porc|viande|🐖
pork tenderloin,pork loin|filet de porc|viande|🐖
minced pork,ground pork,pork mince|haché de porc|viande|🐖
lamb|agneau|viande|🐑
lamb mince,minced lamb,ground lamb|haché d'agneau|viande|🐑
lamb leg,leg of lamb|gigot d'agneau|viande|🐑
lamb shoulder|épaule d'agneau|viande|🐑
lamb chops|côtelettes d'agneau|viande|🐑
lamb shank,lamb shanks|souris d'agneau|viande|🐑
veal|veau|viande|🥩
duck,duck legs|canard|viande|🦆
duck breast|magret de canard|viande|🦆
turkey,turkey breast|dinde|viande|🦃
turkey mince|haché de dinde|viande|🦃
goat meat,goat|viande de chèvre|viande|🐐
sausages,sausage,pork sausages|saucisses|viande|🌭
italian sausage|saucisses italiennes|viande|🌭
rabbit|lapin|viande|🐇
venison|chevreuil|viande|🦌
chorizo|chorizo|charc|🌭
bacon,streaky bacon,smoked bacon,bacon lardons,lardons|lardons|charc|🥓
pancetta|pancetta|charc|🥓
ham,cooked ham|jambon|charc|🍖
prosciutto,parma ham,serrano ham|jambon cru|charc|🍖
salami|salami|charc|🍖
smoked salmon|saumon fumé|poisson|🐟
salmon,salmon fillet,salmon fillets|saumon|poisson|🐟
cod,cod fillet,cod fillets,salt cod|cabillaud|poisson|🐟
haddock,smoked haddock|églefin|poisson|🐟
tuna,tuna steak|thon|poisson|🐟
prawns,king prawns,shrimp,tiger prawns,raw king prawns,shrimps|crevettes|poisson|🦐
mussels|moules|poisson|🦪
squid|calamar|poisson|🦑
white fish,white fish fillets|poisson blanc|poisson|🐟
mackerel|maquereau|poisson|🐟
scallops|noix de Saint-Jacques|poisson|🦪
crab,crab meat|crabe|poisson|🦀
lobster|homard|poisson|🦞
sea bass|bar|poisson|🐟
trout|truite|poisson|🐟
monkfish|lotte|poisson|🐟
clams|palourdes|poisson|🦪
milk,whole milk,semi-skimmed milk|lait|cremerie|🥛
butter,unsalted butter,salted butter|beurre|cremerie|🧈
eggs,egg,free-range eggs,large eggs|œufs|cremerie|🥚
egg yolks,egg yolk|jaunes d'œufs|cremerie|🥚
egg white,egg whites|blancs d'œufs|cremerie|🥚
double cream,heavy cream,whipping cream,single cream,cream,thickened cream|crème liquide|cremerie|🥛
sour cream|crème aigre|cremerie|🥛
creme fraiche|crème fraîche|cremerie|🥛
yogurt,greek yogurt,natural yoghurt,yoghurt,plain yogurt,greek yoghurt|yaourt|cremerie|🥛
buttermilk|babeurre|cremerie|🥛
mascarpone|mascarpone|cremerie|🧀
puff pastry|pâte feuilletée|cremerie|🥐
shortcrust pastry|pâte brisée|cremerie|🥧
filo pastry|pâte filo|cremerie|🥐
cheese|fromage|fromage|🧀
grated cheese,grated emmental,shredded cheese|fromage râpé|fromage|🧀
reblochon|reblochon|fromage|🧀
apple sauce,applesauce,apple compote|compote de pommes|conserve|🍎
brown beer,dark beer|bière brune|boisson|🍺
gingerbread|pain d'épices|petitdej|🍞
frozen chips,french fries,fries|frites (surgelées ou fraîches)|surg|🍟
mixed mince,pork and beef mince|haché porc et bœuf|viande|🥩
liege syrup|sirop de Liège|petitdej|🍯
vol-au-vent cases,vol au vent cases|bouchées feuilletées (vol-au-vent)|boul|🥐
chicory,endives,endive,belgian endive|chicons|leg|🥬
sliced bread|pain de mie|boul|🍞
filet americain|filet américain|charc|🥩
turkey escalope,turkey escalopes|escalopes de dinde|viande|🦃
cordon bleu|cordons bleus|viande|🍗
breaded fish,fish fingers|poisson pané|surg|🐟
croutons|croûtons|boul|🍞
smoked sausage|saucisse fumée|charc|🌭
frankfurters|saucisses de Francfort|charc|🌭
pork roast|rôti de porc|viande|🐖
pizza dough|pâte à pizza|cremerie|🍕
cheddar cheese,cheddar,mature cheddar|cheddar|fromage|🧀
parmesan,parmesan cheese,parmigiano reggiano|parmesan|fromage|🧀
mozzarella,mozzarella balls,buffalo mozzarella|mozzarella|fromage|🧀
feta,feta cheese|feta|fromage|🧀
ricotta|ricotta|fromage|🧀
goats cheese,goat cheese|fromage de chèvre|fromage|🧀
gruyere,gruyère|gruyère|fromage|🧀
cream cheese|fromage frais|fromage|🧀
stilton cheese,stilton,blue cheese|fromage bleu|fromage|🧀
brie|brie|fromage|🧀
halloumi|halloumi|fromage|🧀
paneer|paneer|fromage|🧀
gouda|gouda|fromage|🧀
emmental|emmental|fromage|🧀
pecorino|pecorino|fromage|🧀
bread,white bread,crusty bread|pain|boul|🍞
baguette|baguette|boul|🥖
burger buns,bun,buns|pains à burger|boul|🍔
pitta bread,pita bread|pains pita|boul|🫓
naan bread,naan|pains naan|boul|🫓
brioche|brioche|boul|🍞
ciabatta|ciabatta|boul|🍞
sourdough bread|pain au levain|boul|🍞
english muffins|muffins anglais|boul|🍞
pasta,dried pasta|pâtes|pates|🍝
spaghetti|spaghetti|pates|🍝
penne,penne rigate|penne|pates|🍝
linguine|linguine|pates|🍝
tagliatelle|tagliatelle|pates|🍝
fusilli|fusilli|pates|🍝
lasagne sheets,lasagna sheets|feuilles de lasagne|pates|🍝
macaroni|macaroni|pates|🍝
farfalle|farfalle|pates|🍝
rigatoni|rigatoni|pates|🍝
orzo|orzo|pates|🍝
gnocchi|gnocchi|pates|🥔
rice,white rice,long grain rice|riz|pates|🍚
basmati rice|riz basmati|pates|🍚
arborio rice,risotto rice|riz à risotto|pates|🍚
jasmine rice|riz jasmin|pates|🍚
brown rice|riz complet|pates|🍚
couscous|couscous|pates|🍚
bulgur wheat,bulgur|boulgour|pates|🍚
quinoa|quinoa|pates|🍚
polenta|polenta|pates|🍚
passata,tomato sauce,pasta sauce|coulis de tomates|pates|🥫
chopped tomatoes,canned tomatoes,tinned tomatoes,plum tomatoes tinned,diced tomatoes|tomates concassées|pates|🥫
tomato puree,tomato paste|concentré de tomates|pates|🥫
pesto|pesto|pates|🌿
chickpeas|pois chiches|conserve|🥫
kidney beans,red kidney beans|haricots rouges|conserve|🥫
black beans|haricots noirs|conserve|🥫
cannellini beans,white beans,haricot beans|haricots blancs|conserve|🥫
butter beans|haricots de Lima|conserve|🥫
baked beans|haricots à la tomate|conserve|🥫
lentils,green lentils,brown lentils,puy lentils|lentilles|conserve|🫘
red lentils|lentilles corail|conserve|🫘
sweetcorn,corn,canned corn|maïs|conserve|🌽
tinned tuna,canned tuna|thon en boîte|conserve|🐟
sardines|sardines|conserve|🐟
anchovy fillet,anchovy fillets,anchovies|anchois|conserve|🐟
olives,black olives,green olives,kalamata olives|olives|conserve|🫒
capers|câpres|conserve|🫙
sun-dried tomatoes,sundried tomatoes|tomates séchées|conserve|🍅
gherkins,pickles|cornichons|conserve|🥒
chicken stock,chicken broth,chicken stock cube|bouillon de volaille|conserve|🥣
beef stock,beef broth,beef stock cube,beef stock concentrate|bouillon de bœuf|conserve|🥣
vegetable stock,vegetable broth,vegetable stock cube|bouillon de légumes|conserve|🥣
stock,stock cube,fish stock|bouillon|conserve|🥣
soy sauce,light soy sauce|sauce soja|monde|🥢
dark soy sauce|sauce soja foncée|monde|🥢
fish sauce|sauce poisson (nuoc-mâm)|monde|🥢
oyster sauce|sauce d'huître|monde|🥢
coconut milk|lait de coco|monde|🥥
coconut cream|crème de coco|monde|🥥
red curry paste,green curry paste,thai red curry paste,thai green curry paste,curry paste|pâte de curry|monde|🍛
sesame seed oil,sesame oil|huile de sésame|monde|🫙
rice vinegar|vinaigre de riz|monde|🫙
hoisin sauce|sauce hoisin|monde|🥢
sriracha|sriracha|monde|🌶️
tahini|tahini|monde|🫙
tortillas,flour tortilla,flour tortillas,tortilla wraps,wraps|tortillas|monde|🌯
taco shells|tacos|monde|🌮
corn tortillas|tortillas de maïs|monde|🌮
egg noodles|nouilles aux œufs|monde|🍜
rice noodles,rice vermicelli|nouilles de riz|monde|🍜
noodles,udon noodles,ramen noodles|nouilles|monde|🍜
miso,miso paste|miso|monde|🥢
mirin|mirin|monde|🥢
sake|saké|monde|🍶
harissa,harissa paste|harissa|monde|🌶️
tamarind paste,tamarind|tamarin|monde|🫙
nori,nori sheets|feuilles de nori|monde|🍙
sweet chilli sauce|sauce chili douce|monde|🌶️
gochujang|gochujang|monde|🌶️
kimchi|kimchi|monde|🥬
tofu|tofu|monde|🧈
olive oil,extra virgin olive oil|huile d'olive|condi|🫒
vegetable oil,sunflower oil,rapeseed oil,canola oil,groundnut oil,peanut oil|huile végétale|condi|🫙
oil,cooking oil|huile|condi|🫙
red wine vinegar|vinaigre de vin rouge|condi|🫙
white wine vinegar|vinaigre de vin blanc|condi|🫙
balsamic vinegar|vinaigre balsamique|condi|🫙
cider vinegar,apple cider vinegar|vinaigre de cidre|condi|🫙
vinegar,white vinegar|vinaigre|condi|🫙
mustard,english mustard,mustard powder|moutarde|condi|🫙
dijon mustard|moutarde de Dijon|condi|🫙
wholegrain mustard|moutarde à l'ancienne|condi|🫙
mayonnaise|mayonnaise|condi|🫙
ketchup,tomato ketchup|ketchup|condi|🍅
worcestershire sauce|sauce Worcestershire|condi|🫙
tabasco sauce,tabasco|tabasco|condi|🌶️
hot sauce|sauce piquante|condi|🌶️
bbq sauce,barbecue sauce|sauce barbecue|condi|🫙
salt,sea salt,kosher salt,table salt|sel|epices|🧂
black pepper,pepper,ground black pepper,white pepper,peppercorns|poivre|epices|🧂
cumin,ground cumin,cumin seeds|cumin|epices|🧂
paprika,sweet paprika|paprika|epices|🧂
smoked paprika|paprika fumé|epices|🧂
cinnamon,ground cinnamon,cinnamon stick|cannelle|epices|🧂
turmeric,ground turmeric,turmeric powder|curcuma|epices|🧂
chilli powder,chili powder,red chilli powder|piment en poudre|epices|🌶️
cayenne pepper|piment de Cayenne|epices|🌶️
curry powder|curry en poudre|epices|🍛
garam masala|garam masala|epices|🧂
coriander seeds|graines de coriandre|epices|🧂
ground coriander|coriandre moulue|epices|🧂
nutmeg,ground nutmeg|noix de muscade|epices|🧂
oregano,dried oregano|origan|epices|🌿
thyme,dried thyme,fresh thyme,thyme sprigs|thym|epices|🌿
rosemary,fresh rosemary|romarin|epices|🌿
bay leaf,bay leaves|laurier|epices|🌿
mixed herbs,dried herbs,herbes de provence,italian seasoning|herbes de Provence|epices|🌿
sage|sauge|epices|🌿
cloves|clous de girofle|epices|🧂
cardamom,cardamom pods|cardamome|epices|🧂
chilli flakes,red pepper flakes,chili flakes,red chilli flakes|piment en flocons|epices|🌶️
fennel seeds|graines de fenouil|epices|🧂
mustard seeds|graines de moutarde|epices|🧂
star anise|anis étoilé|epices|🧂
saffron|safran|epices|🧂
allspice|quatre-épices|epices|🧂
ground ginger|gingembre moulu|epices|🧂
five spice powder,chinese five spice|cinq-épices|epices|🧂
cajun,cajun seasoning|épices cajun|epices|🧂
garlic powder|ail en poudre|epices|🧄
onion powder|oignon en poudre|epices|🧅
plain flour,flour,all purpose flour,all-purpose flour,wholemeal flour|farine|patiss|🌾
self-raising flour,self raising flour|farine fermentante|patiss|🌾
bread flour,strong white bread flour|farine à pain|patiss|🌾
sugar,white sugar,granulated sugar|sucre|patiss|🍬
caster sugar,superfine sugar|sucre semoule|patiss|🍬
brown sugar,light brown soft sugar,dark brown soft sugar,muscovado sugar,demerara sugar|cassonade|patiss|🍬
icing sugar,powdered sugar,confectioners sugar|sucre glace|patiss|🍬
baking powder|levure chimique|patiss|🧁
bicarbonate of soda,baking soda|bicarbonate|patiss|🧁
yeast,dried yeast,fast action yeast,instant yeast|levure de boulanger|patiss|🍞
cocoa,cocoa powder|cacao en poudre|patiss|🍫
dark chocolate,plain chocolate,dark chocolate chips|chocolat noir|patiss|🍫
milk chocolate|chocolat au lait|patiss|🍫
white chocolate|chocolat blanc|patiss|🍫
chocolate chips|pépites de chocolat|patiss|🍫
vanilla extract,vanilla essence,vanilla|extrait de vanille|patiss|🍦
vanilla pod|gousse de vanille|patiss|🍦
cornstarch,cornflour,corn starch|maïzena|patiss|🌾
gelatine,gelatin,gelatine leafs|gélatine|patiss|🧁
golden syrup|sirop de sucre|patiss|🍯
condensed milk,sweetened condensed milk|lait concentré sucré|patiss|🥛
evaporated milk|lait concentré non sucré|patiss|🥛
desiccated coconut,shredded coconut|noix de coco râpée|patiss|🥥
ground almonds,almond flour|poudre d'amandes|patiss|🥜
breadcrumbs,panko breadcrumbs,panko|chapelure|patiss|🍞
almonds,flaked almonds|amandes|apero|🥜
walnuts|noix|apero|🥜
pecan nuts,pecans|noix de pécan|apero|🥜
peanuts|cacahuètes|apero|🥜
cashew nuts,cashews|noix de cajou|apero|🥜
pine nuts|pignons de pin|apero|🥜
pistachios|pistaches|apero|🥜
hazelnuts|noisettes|apero|🥜
raisins|raisins secs|apero|🍇
sultanas|raisins sultanines|apero|🍇
dried apricots|abricots secs|apero|🍑
dates,medjool dates|dattes|apero|🌴
sesame seeds|graines de sésame|apero|🌰
chips,crisps|chips|apero|🥔
oats,rolled oats,porridge oats|flocons d'avoine|petitdej|🥣
honey|miel|petitdej|🍯
maple syrup|sirop d'érable|petitdej|🍁
jam,strawberry jam,raspberry jam,apricot jam|confiture|petitdej|🍓
peanut butter|beurre de cacahuète|petitdej|🥜
nutella|pâte à tartiner|petitdej|🍫
digestive biscuits,biscuits|biscuits|petitdej|🍪
coffee,espresso|café|petitdej|☕
tea|thé|petitdej|🍵
red wine|vin rouge|boisson|🍷
white wine,dry white wine|vin blanc|boisson|🥂
beer,stout,ale|bière|boisson|🍺
water,cold water,boiling water,warm water,hot water|eau|boisson|💧
cider|cidre|boisson|🍏
brandy,cognac|cognac|boisson|🥃
rum,dark rum|rhum|boisson|🥃
orange juice|jus d'orange|boisson|🧃
apple juice|jus de pomme|boisson|🧃
sherry|xérès|boisson|🍷
port|porto|boisson|🍷
egg plants,eggplants,egg plant|aubergine|leg|🍆
corn flour,cornflour|maïzena|patiss|🌾
potato starch,starch,tapioca|fécule|patiss|🌾
orange blossom water|eau de fleur d'oranger|monde|🌸
rose water|eau de rose|monde|🌹
water chestnut,water chestnuts|châtaignes d'eau|monde|🥢
bamboo shoot,bamboo shoots|pousses de bambou|monde|🎍
coconut oil|huile de coco|condi|🥥
banana leaves|feuilles de bananier|monde|🍃
sichuan pepper|poivre du Sichuan|epices|🧂
romano pepper|poivron romano|leg|🫑
duck sauce|sauce aigre-douce|monde|🥢
sugar snap peas,mangetout,snow peas|pois gourmands|leg|🫛
lime leaves,kaffir lime leaves,makrut lime leaves|feuilles de combava|monde|🍃
tinned tomatos,tinned tomato|tomates concassées|pates|🥫
sesame seed|graines de sésame|apero|🌰
hotsauce,tobasco sauce|sauce piquante|condi|🌶️
challots|échalote|leg|🧅
marjoram|marjolaine|epices|🌿
ground cardomom,ground cardamom|cardamome moulue|epices|🧂
custard|crème anglaise|cremerie|🍮
swede|rutabaga|leg|🥔
pistachio|pistaches|apero|🥜
sauerkraut|choucroute|charc|🥬
semolina,semolina flour|semoule|pates|🌾
prunes|pruneaux|apero|🫐
broad beans|fèves|surg|🫛
galangal|galanga|monde|🫚
ghee|ghee|monde|🧈
currants|raisins de Corinthe|apero|🍇
black pudding,morcilla|boudin noir|charc|🌭
fettuccine|fettuccine|pates|🍝
horseradish|raifort|condi|🫙
lard,suet,goose fat,shortening|matière grasse (saindoux)|cremerie|🧈
molasses,black treacle|mélasse|patiss|🍯
almond extract,almond essence|extrait d'amande|patiss|🍦
dulce de leche|confiture de lait|petitdej|🍮
caraway seed,caraway seeds|graines de carvi|epices|🧂
dried fruit,fruit mix,mixed dried fruit|fruits secs|apero|🍇
cornmeal|farine de maïs|patiss|🌽
apricot,apricots|abricots|leg|🍑
poppy seeds|graines de pavot|patiss|🌰
marzipan|pâte d'amande|patiss|🍬
juniper berries|baies de genièvre|epices|🫐
oysters|huîtres|poisson|🦪
fenugreek|fenugrec|epices|🧂
sumac|sumac|epices|🧂
bouquet garni|bouquet garni|epices|🌿
mixed spice,all purpose seasoning,seasoning|mélange d'épices|epices|🧂
refried beans|haricots frits|monde|🫘
salsa,green salsa,pico de gallo sauce|salsa|monde|🌶️
hummus|houmous|charc|🫙
kielbasa|saucisse polonaise|charc|🌭
frozen mixed berries|fruits rouges surgelés|surg|🫐
frozen seafood mix|fruits de mer surgelés|surg|🦐
stir fry vegetables|légumes pour wok|surg|🥦
cooking wine,shaoxing wine|vin de cuisson chinois|monde|🍶
buckwheat|sarrasin|pates|🌾
mincemeat|garniture aux fruits secs|patiss|🥧
jerusalem artichokes|topinambours|leg|🥔
meringue nests,meringue|meringues|patiss|🍥
mixed peel,candied peel,glace cherry|fruits confits|patiss|🍒
cassava,yuca|manioc|leg|🥔
miniature marshmallows,marshmallows|guimauves|patiss|🍬
chimichurri sauce|sauce chimichurri|monde|🌿
pretzels|bretzels|apero|🥨
ground clove,ground cloves|clou de girofle moulu|epices|🧂
fish fillet,fish fillets|filets de poisson|poisson|🐟
soya bean,soy beans,edamame|soja|surg|🫛
plum sauce|sauce aux prunes|monde|🥢
enchilada sauce|sauce enchilada|monde|🌶️
fajita seasoning|épices fajitas|monde|🌮
red snapper,barramundi|poisson (vivaneau)|poisson|🐟
pigs trotters|pieds de porc|viande|🐖
vegetable millk,vegetable milk|lait végétal|cremerie|🥛
frozen peas,peas,garden peas|petits pois|surg|🫛
ice cream,vanilla ice cream|glace|surg|🍨
ice,ice cubes|glaçons|surg|🧊
`;

/* Mots-clés français pour classer les articles ajoutés à la main */
const FR_EXTRA = `
papier toilette,pq,essuie-tout,sopalin,mouchoirs,lessive,adoucissant,liquide vaisselle,pastilles lave-vaisselle,eponge,eponges,sacs poubelle,sac poubelle,dentifrice,brosse a dents,shampoing,gel douche,savon,deodorant,rasoirs,cotons,coton-tiges,serviettes hygieniques,tampons,couches,lingettes,javel,nettoyant,film alimentaire,papier aluminium,papier cuisson,piles,ampoules,bougies|maison|🧽
yaourts,skyr,fromage blanc,petits suisses,danette,creme dessert,lait d'avoine,lait d'amande,boisson vegetale|cremerie|🥛
pain de mie,pistolets,croissants,pains au chocolat,cramiques,craquelin,couques,sandwichs|boul|🥖
jus,soda,coca,limonade,eau petillante,eau plate,sirop,bieres,vin,champagne,ice tea,lait chocolate|boisson|🧃
cereales,muesli,granola,speculoos,gaufres,biscottes,pate a tartiner,chocolat|petitdej|🥣
chips,cacahuetes,noix melangees,biscuits aperitif,tuc,crackers|apero|🥨
frites surgelees,frites,pizza,pizzas,legumes surgeles,poisson pane,glaces,croquettes|surg|🧊
pommes,poires,bananes,clementines,mandarines,salade,tomates,concombre,carottes,oignons,courgettes,poivrons,champignons,brocoli,fruits,legumes,herbes fraiches,endives,chicons,haricots|leg|🥦
filet americain,americain,hache,saucisse,boulettes,poulet,dinde,steak,cotelettes,roti|viande|🥩
jambon,salami,saucisson,pate,pâté,dés de jambon,lardons,salade de poulet,houmous,taboule|charc|🥓
fromage rape,fromage en tranches,gouda,brie,camembert,herve,chimay,maredsous,boursin,philadelphia|fromage|🧀
oeufs,beurre,margarine,creme,lait|cremerie|🥛
sauce tomate,sauce bolognaise,sauce pesto,sauce pates,spaghettis,riz,nouilles,pates,lasagnes|pates|🍝
mayonnaise,ketchup,moutarde,vinaigrette,sauce andalouse,sauce samourai,huile,vinaigre,cornichons|condi|🫙
croquettes chien,croquettes chat,litiere,nourriture chat,nourriture chien|divers|🐾
`;

/* Cuisines : anglais (zone ou pays) → [français, code pays pour drapeau] */
const CUISINES = {
  'French': ['Française','FR'], 'France': ['Française','FR'],
  'Belgian': ['Belge','BE'], 'Belgium': ['Belge','BE'],
  'Italian': ['Italienne','IT'], 'Italy': ['Italienne','IT'],
  'Spanish': ['Espagnole','ES'], 'Spain': ['Espagnole','ES'],
  'Portuguese': ['Portugaise','PT'], 'Portugal': ['Portugaise','PT'],
  'Greek': ['Grecque','GR'], 'Greece': ['Grecque','GR'],
  'British': ['Britannique','GB'], 'United Kingdom': ['Britannique','GB'], 'UK': ['Britannique','GB'],
  'Irish': ['Irlandaise','IE'], 'Ireland': ['Irlandaise','IE'],
  'Dutch': ['Néerlandaise','NL'], 'Netherlands': ['Néerlandaise','NL'],
  'German': ['Allemande','DE'], 'Germany': ['Allemande','DE'],
  'Swiss': ['Suisse','CH'], 'Switzerland': ['Suisse','CH'],
  'Austrian': ['Autrichienne','AT'], 'Austria': ['Autrichienne','AT'],
  'Polish': ['Polonaise','PL'], 'Poland': ['Polonaise','PL'],
  'Hungarian': ['Hongroise','HU'], 'Hungary': ['Hongroise','HU'],
  'Croatian': ['Croate','HR'], 'Croatia': ['Croate','HR'],
  'Russian': ['Russe','RU'], 'Russia': ['Russe','RU'],
  'Ukrainian': ['Ukrainienne','UA'], 'Ukraine': ['Ukrainienne','UA'],
  'Swedish': ['Suédoise','SE'], 'Sweden': ['Suédoise','SE'],
  'Norwegian': ['Norvégienne','NO'], 'Norway': ['Norvégienne','NO'],
  'Danish': ['Danoise','DK'], 'Denmark': ['Danoise','DK'],
  'Finnish': ['Finlandaise','FI'], 'Finland': ['Finlandaise','FI'],
  'Czech': ['Tchèque','CZ'], 'Romanian': ['Roumaine','RO'], 'Bulgarian': ['Bulgare','BG'], 'Serbian': ['Serbe','RS'],
  'Georgian': ['Géorgienne','GE'], 'Armenian': ['Arménienne','AM'], 'Albanian': ['Albanaise','AL'], 'Bosnian': ['Bosnienne','BA'],
  'Turkish': ['Turque','TR'], 'Turkey': ['Turque','TR'],
  'Moroccan': ['Marocaine','MA'], 'Morocco': ['Marocaine','MA'],
  'Tunisian': ['Tunisienne','TN'], 'Tunisia': ['Tunisienne','TN'],
  'Algerian': ['Algérienne','DZ'], 'Algeria': ['Algérienne','DZ'],
  'Egyptian': ['Égyptienne','EG'], 'Egypt': ['Égyptienne','EG'],
  'Lebanese': ['Libanaise','LB'], 'Lebanon': ['Libanaise','LB'],
  'Syrian': ['Syrienne','SY'], 'Israeli': ['Israélienne','IL'], 'Palestinian': ['Palestinienne','PS'],
  'Iranian': ['Iranienne','IR'], 'Iran': ['Iranienne','IR'], 'Iraqi': ['Irakienne','IQ'],
  'Saudi Arabian': ['Saoudienne','SA'], 'Emirati': ['Émiratie','AE'], 'Yemeni': ['Yéménite','YE'],
  'Indian': ['Indienne','IN'], 'India': ['Indienne','IN'],
  'Pakistani': ['Pakistanaise','PK'], 'Bangladeshi': ['Bangladaise','BD'], 'Sri Lankan': ['Sri-lankaise','LK'], 'Nepalese': ['Népalaise','NP'], 'Afghan': ['Afghane','AF'],
  'Chinese': ['Chinoise','CN'], 'China': ['Chinoise','CN'],
  'Japanese': ['Japonaise','JP'], 'Japan': ['Japonaise','JP'],
  'Korean': ['Coréenne','KR'], 'South Korean': ['Coréenne','KR'], 'South Korea': ['Coréenne','KR'],
  'Thai': ['Thaïlandaise','TH'], 'Thailand': ['Thaïlandaise','TH'],
  'Vietnamese': ['Vietnamienne','VN'], 'Vietnam': ['Vietnamienne','VN'],
  'Malaysian': ['Malaisienne','MY'], 'Malaysia': ['Malaisienne','MY'],
  'Indonesian': ['Indonésienne','ID'], 'Indonesia': ['Indonésienne','ID'],
  'Filipino': ['Philippine','PH'], 'Philippines': ['Philippine','PH'],
  'Singaporean': ['Singapourienne','SG'], 'Taiwanese': ['Taïwanaise','TW'], 'Burmese': ['Birmane','MM'], 'Cambodian': ['Cambodgienne','KH'],
  'American': ['Américaine','US'], 'United States': ['Américaine','US'], 'USA': ['Américaine','US'],
  'Canadian': ['Canadienne','CA'], 'Canada': ['Canadienne','CA'],
  'Mexican': ['Mexicaine','MX'], 'Mexico': ['Mexicaine','MX'],
  'Jamaican': ['Jamaïcaine','JM'], 'Jamaica': ['Jamaïcaine','JM'],
  'Cuban': ['Cubaine','CU'], 'Brazilian': ['Brésilienne','BR'], 'Brazil': ['Brésilienne','BR'],
  'Argentine': ['Argentine','AR'], 'Argentina': ['Argentine','AR'],
  'Peruvian': ['Péruvienne','PE'], 'Peru': ['Péruvienne','PE'],
  'Colombian': ['Colombienne','CO'], 'Chilean': ['Chilienne','CL'], 'Venezuelan': ['Vénézuélienne','VE'], 'Uruguayan': ['Uruguayenne','UY'],
  'Kenyan': ['Kényane','KE'], 'Nigerian': ['Nigériane','NG'], 'Ethiopian': ['Éthiopienne','ET'], 'Senegalese': ['Sénégalaise','SN'],
  'South African': ['Sud-africaine','ZA'], 'Ghanaian': ['Ghanéenne','GH'], 'Congolese': ['Congolaise','CD'],
  'Bulgaria': ['Bulgare','BG'], 'Chile': ['Chilienne','CL'], 'Dominica': ['Dominiquaise','DM'], 'Colombia': ['Colombienne','CO'],
  'Cambodia': ['Cambodgienne','KH'], 'Antigua and Barbuda': ['Antiguaise','AG'], 'Estonia': ['Estonienne','EE'], 'Aruba': ['Arubaise','AW'],
  'Venezuela': ['Vénézuélienne','VE'], 'Albania': ['Albanaise','AL'], 'Laos': ['Laotienne','LA'], 'Cuba': ['Cubaine','CU'], 'Angola': ['Angolaise','AO'],
  'Cayman Islands': ['Caïmanaise','KY'], 'Barbados': ['Barbadienne','BB'], 'Costa Rica': ['Costaricienne','CR'], 'Botswana': ['Botswanaise','BW'],
  'Afghanistan': ['Afghane','AF'], 'Bangladesh': ['Bangladaise','BD'], 'Slovakia': ['Slovaque','SK'], 'Bahamas': ['Bahaméenne','BS'],
  'Armenia': ['Arménienne','AM'], 'Azerbaijan': ['Azerbaïdjanaise','AZ'], 'Andorra': ['Andorrane','AD'],
  'Australian': ['Australienne','AU'], 'Australia': ['Australienne','AU'], 'New Zealander': ['Néo-zélandaise','NZ']
};

/* Catégories TheMealDB */
const CATS = {
  Beef: 'Bœuf', Chicken: 'Poulet', Dessert: 'Dessert', Lamb: 'Agneau', Miscellaneous: 'Divers', Pasta: 'Pâtes',
  Pork: 'Porc', Seafood: 'Poisson & fruits de mer', Side: 'Accompagnement', Starter: 'Entrée', Vegan: 'Vegan',
  Vegetarian: 'Végétarien', Breakfast: 'Petit-déjeuner', Goat: 'Chèvre'
};

/* Types de plats proposés comme critères */
const DISH_TYPES = [
  { id: 'main',     label: 'Plat principal', emoji: '🍽️' },
  { id: 'chicken',  label: 'Poulet',         emoji: '🍗' },
  { id: 'beef',     label: 'Bœuf',           emoji: '🥩' },
  { id: 'pork',     label: 'Porc',           emoji: '🐖' },
  { id: 'lamb',     label: 'Agneau',         emoji: '🐑' },
  { id: 'fish',     label: 'Poisson & mer',  emoji: '🐟' },
  { id: 'pasta',    label: 'Pâtes',          emoji: '🍝' },
  { id: 'rice',     label: 'Riz',            emoji: '🍚' },
  { id: 'veggie',   label: 'Végétarien',     emoji: '🥦' },
  { id: 'vegan',    label: 'Vegan',          emoji: '🌱' },
  { id: 'soup',     label: 'Soupe',          emoji: '🥣' },
  { id: 'starter',  label: 'Entrée',         emoji: '🥗' },
  { id: 'side',     label: 'Accompagnement', emoji: '🍟' },
  { id: 'breakfast',label: 'Petit-déj',      emoji: '🍳' },
  { id: 'dessert',  label: 'Dessert',        emoji: '🍰' }
];

/* Styles de plats (filtres) */
const DISH_STYLES = [
  { id: 'classic',  label: 'Classique & simple', emoji: '⭐' },
  { id: 'complete', label: 'Plat complet',       emoji: '🍽️' },
  { id: 'comfort',  label: 'Réconfortant',       emoji: '🛋️' },
  { id: 'healthy',  label: 'Healthy / léger',    emoji: '🥗' },
  { id: 'easy',     label: 'Ingrédients faciles', emoji: '🛒' }
];

/* Mots descriptifs fréquents dans les mesures */
const DESCRIPTORS = {
  'chopped': 'haché', 'finely chopped': 'finement haché', 'roughly chopped': 'grossièrement haché', 'sliced': 'émincé',
  'thinly sliced': 'finement émincé', 'diced': 'en dés', 'grated': 'râpé', 'minced': 'haché', 'crushed': 'écrasé',
  'beaten': 'battu', 'melted': 'fondu', 'softened': 'ramolli', 'peeled': 'pelé', 'cubed': 'en cubes', 'halved': 'coupé en deux',
  'quartered': 'en quartiers', 'shredded': 'effiloché', 'juice of': 'jus de', 'zest of': 'zeste de', 'to taste': 'au goût',
  'to serve': 'pour servir', 'garnish': 'pour décorer', 'to garnish': 'pour décorer', 'for frying': 'pour la cuisson',
  'as required': 'selon besoin', 'dusting': 'pour saupoudrer', 'sprinkling': 'une pincée', 'drizzle': 'un filet',
  'chopped fresh': 'frais haché', 'fresh': 'frais', 'dried': 'séché', 'ground': 'moulu', 'large': 'gros', 'small': 'petit',
  'medium': 'moyen', 'whole': 'entier', 'boneless': 'désossé', 'skinless': 'sans peau', 'cooked': 'cuit', 'frozen': 'surgelé',
  'optional': 'facultatif', 'room temperature': 'à température ambiante', 'cold': 'froid', 'warm': 'tiède', 'hot': 'chaud',
  'rinsed': 'rincé', 'drained': 'égoutté', 'pitted': 'dénoyauté', 'deseeded': 'épépiné', 'trimmed': 'paré', 'mashed': 'écrasé',
  'to cover': 'à couvert', 'for brushing': 'pour badigeonner', 'for greasing': 'pour graisser', 'pinch': 'pincée', 'dash': 'trait'
};

/* Thèmes de couleurs prédéfinis */
const COLOR_PRESETS = {
  'Popote':  { bg:'#F6F1E9', surface:'#FFFFFF', text:'#2B2622', muted:'#8A7F75', accent:'#E2603B', accent2:'#3E7C59', paper:'#FFFDF4', ink:'#1F3F8F', lines:'#C9DAEC', margin:'#E89090', marker:'#FFE27A', tabbar:'#FFFFFF', done:'#A7A199' },
  'Nuit':    { bg:'#16181D', surface:'#22262E', text:'#F1EEE8', muted:'#9AA0AA', accent:'#FF8A5B', accent2:'#6CC79A', paper:'#1E2128', ink:'#E6E9F2', lines:'#2F3541', margin:'#8E4C4C', marker:'#6A5A1E', tabbar:'#1C1F25', done:'#6C717B' },
  'Pastel':  { bg:'#F4F0FA', surface:'#FFFFFF', text:'#3A3350', muted:'#8C86A0', accent:'#B07CE8', accent2:'#5FB7A8', paper:'#FFFDFB', ink:'#5B3FA0', lines:'#E3DCF3', margin:'#F2A7C3', marker:'#FFD6E8', tabbar:'#FFFFFF', done:'#B3AEC2' },
  'Kraft':   { bg:'#E9DCC5', surface:'#F7EFE2', text:'#3B2E22', muted:'#86735E', accent:'#B5532E', accent2:'#5E7A3A', paper:'#EBDDC3', ink:'#2D2418', lines:'#CDB894', margin:'#B5532E', marker:'#F2C66D', tabbar:'#F7EFE2', done:'#9A8A74' },
  'Menthe':  { bg:'#EEF6F2', surface:'#FFFFFF', text:'#1F3A30', muted:'#6E8A7E', accent:'#2FA37A', accent2:'#F08A4B', paper:'#FBFFFD', ink:'#155E46', lines:'#CFE6DC', margin:'#F2A28A', marker:'#C9F2DE', tabbar:'#FFFFFF', done:'#9DB3A9' }
};

const COLOR_LABELS = {
  bg: 'Fond de l’app', surface: 'Cartes', text: 'Texte', muted: 'Texte secondaire', accent: 'Couleur principale',
  accent2: 'Couleur secondaire', paper: 'Papier (liste)', ink: 'Encre (liste)', lines: 'Lignes du cahier',
  margin: 'Marge rouge', marker: 'Surligneur rayons', tabbar: 'Barre d’onglets', done: 'Articles pris'
};

const DEFAULT_TEXTS = {
  appName: 'Popote',
  tabWeek: 'Semaine', tabRecipes: 'Recettes', tabList: 'Courses', tabSettings: 'Réglages',
  weekTitle: 'Nos repas', planBtn: 'Planifier la semaine', unscheduled: 'À caser',
  listTitle: 'Liste de courses', storeName: 'Colruyt', addItemPh: 'Ajouter un article…',
  recipesTitle: 'Recettes', emptyWeek: 'Rien de prévu ce jour-là',
  lunch: 'Midi', dinner: 'Soir'
};

const TEXT_LABELS = {
  appName: 'Nom de l’application', tabWeek: 'Onglet semaine', tabRecipes: 'Onglet recettes', tabList: 'Onglet courses',
  tabSettings: 'Onglet réglages', weekTitle: 'Titre de la semaine', planBtn: 'Bouton planifier', unscheduled: 'Repas sans jour',
  listTitle: 'Titre de la liste', storeName: 'Nom du magasin', addItemPh: 'Champ d’ajout d’article', recipesTitle: 'Titre recettes',
  emptyWeek: 'Jour vide', lunch: 'Créneau midi', dinner: 'Créneau soir'
};

const FEATURES = [
  ['classicsFirst', 'Mettre les classiques en avant', 'Les plats simples et connus (belges, français…) apparaissent en premier.', true],
  ['translate', 'Traduction automatique en français', 'Titres, ingrédients et étapes des recettes traduits en ligne.', true],
  ['metric', 'Unités métriques', 'Convertit cups, oz, lb… en g / ml.', true],
  ['staples', 'Ignorer les basiques', 'Sel, poivre, eau… ne sont pas ajoutés à la liste.', true],
  ['confirmAdd', 'Vérifier avant d’ajouter aux courses', 'Décocher ce que vous avez déjà avant l’ajout.', true],
  ['autoDays', 'Répartir les plats sur les jours', 'Lors de la planification, chaque plat reçoit un jour.', true],
  ['slots', 'Créneaux midi / soir', 'Préciser si le repas est le midi ou le soir.', false],
  ['lateBanner', 'Rappel des repas en retard', 'Propose de reporter les repas non cuisinés.', true],
  ['emojis', 'Emojis dans la liste', 'Petit dessin devant chaque article.', true],
  ['showSources', 'Afficher « pour quelle recette »', 'Sous chaque article de la liste.', true],
  ['checkedToBottom', 'Descendre les articles pris', 'Les articles cochés passent en bas du rayon.', true],
  ['hideChecked', 'Masquer les articles pris', 'Les articles cochés disparaissent de la liste.', false],
  ['handwriting', 'Style écrit à la main', 'Police manuscrite pour la liste de courses.', true],
  ['paperLines', 'Lignes de cahier', 'Fond de papier ligné pour la liste.', true],
  ['wakeLock', 'Écran toujours allumé (liste)', 'Évite la mise en veille pendant les courses.', true],
  ['share', 'Partage de la liste', 'Bouton pour envoyer la liste par message.', true],
  ['times', 'Temps de préparation', 'Afficher les temps (estimés pour certaines recettes).', true],
  ['favorites', 'Favoris', 'Cœur pour garder ses recettes préférées.', true],
  ['avoidRecent', 'Éviter les recettes récentes', 'Ne repropose pas ce qu’on a mangé ces 3 dernières semaines.', true],
  ['random', 'Bouton « Au hasard »', 'Choisit une recette pour vous.', true],
  ['video', 'Lien vidéo', 'Affiche le lien vers la vidéo de la recette quand elle existe.', true],
  ['spoon', 'Source Spoonacular', 'Ajoute +5000 recettes (clé API gratuite à renseigner).', false]
];

const HAND_FONTS = ['Caveat', 'Patrick Hand', 'Kalam', 'Indie Flower', 'Gloria Hallelujah', 'Shadows Into Light'];

const DEFAULT_STAPLES = ['salt', 'black pepper', 'water'];
