export type FoodGroup =
  | 'Fruits'
  | 'Vegetables'
  | 'Nuts & Seeds'
  | 'Pulses & Legumes'
  | 'Whole Grains';

export interface HealthyFoodItem {
  id: string;
  name: string;
  aliases: string[];
  group: FoodGroup;
  serving: string;
  nutrients: string[];
  benefits: string;
  whoCanTake: string;
  whoCannotTake: string;
  howToEnjoy: string;
}

export const FOOD_GROUPS: Array<'All' | FoodGroup> = [
  'All',
  'Fruits',
  'Vegetables',
  'Nuts & Seeds',
  'Pulses & Legumes',
  'Whole Grains',
];

export const HEALTHY_FOODS_CATALOG: HealthyFoodItem[] = [
  // FRUITS
  {
    id: 'apple',
    name: 'Apple',
    aliases: ['apples', 'seb'],
    group: 'Fruits',
    serving: '1 medium whole apple (with skin)',
    nutrients: ['Pectin Fiber', 'Vitamin C', 'Quercetin', 'Potassium'],
    benefits:
      'Supports healthy digestion, helps lower LDL cholesterol via soluble pectin fiber, and promotes steady satiety with a low glycemic load.',
    whoCanTake:
      'Safe for most adults, children, pregnant women, heart-conscious individuals, and people managing weight or cholesterol.',
    whoCannotTake:
      'People with birch-pollen oral allergy syndrome, fructose malabsorption/IBS (high FODMAP in large servings), or apple seed ingestion should avoid or limit.',
    howToEnjoy: 'Eat fresh with the peel washed well, or slice with unsalted peanut or almond butter.',
  },
  {
    id: 'banana',
    name: 'Banana',
    aliases: ['bananas', 'kela'],
    group: 'Fruits',
    serving: '1 medium banana daily',
    nutrients: ['Potassium', 'Vitamin B6', 'Resistant Starch', 'Magnesium'],
    benefits:
      'Replenishes electrolytes, supports normal blood pressure and muscle function, and soothes mild stomach acidity.',
    whoCanTake:
      'Great for active individuals, athletes, growing children, and adults needing gentle pre-workout energy or potassium.',
    whoCannotTake:
      'People with advanced chronic kidney disease on potassium-restricted diets, latex-fruit allergy, or uncontrolled diabetes (limit ripe large bananas).',
    howToEnjoy: 'Eat slightly spotted for quick energy or greener bananas blended into oats for gut-friendly fiber.',
  },
  {
    id: 'orange-citrus',
    name: 'Orange & Sweet Lime (Mosambi)',
    aliases: ['oranges', 'citrus', 'mosambi', 'tangerine', 'mandarin', 'santra'],
    group: 'Fruits',
    serving: '1 whole medium fruit',
    nutrients: ['Vitamin C', 'Folate', 'Hesperidin', 'Soluble Fiber'],
    benefits:
      'Boosts immune cell defense, supports collagen synthesis and iron absorption from plant meals, and protects blood vessels.',
    whoCanTake:
      'Ideal for general immunity, people recovering from mild colds, iron-deficiency support (with meals), and daily hydration.',
    whoCannotTake:
      'Individuals with acid reflux (GERD), active stomach ulcers, mouth sores, or citrus allergy should limit acidic citrus.',
    howToEnjoy: 'Eat whole segments rather than strained juice to preserve blood-sugar-buffering fiber.',
  },
  {
    id: 'pomegranate',
    name: 'Pomegranate (Anar)',
    aliases: ['anar', 'pomegranates'],
    group: 'Fruits',
    serving: '1/2 cup fresh arils (seeds)',
    nutrients: ['Punicalagins', 'Vitamin C', 'Vitamin K', 'Potassium'],
    benefits:
      'Rich in potent polyphenols that reduce oxidative stress, support arterial blood flow, and aid post-exercise recovery.',
    whoCanTake:
      'Beneficial for adults supporting heart health, mild anemia recovery, and general antioxidant intake.',
    whoCannotTake:
      'People taking blood-pressure medications (watch for additive lowering), blood thinners/statins (check with doctor on concentrated juice), or those with chronic constipation if eating excess seeds.',
    howToEnjoy: 'Sprinkle fresh arils over plain curd, salads, or eat as a crisp afternoon snack.',
  },
  {
    id: 'papaya',
    name: 'Ripe Papaya',
    aliases: ['papita', 'papayas'],
    group: 'Fruits',
    serving: '1 cup cubed ripe papaya',
    nutrients: ['Papain Enzyme', 'Vitamin A', 'Vitamin C', 'Folate'],
    benefits:
      'Natural papain enzymes ease protein digestion, relieve mild constipation, and support skin and eye health.',
    whoCanTake:
      'Helpful for adults with sluggish digestion, mild constipation, and general immunity support.',
    whoCannotTake:
      'Pregnant women must strictly avoid unripe/semi-ripe papaya (contains latex that triggers uterine contractions); also avoid if allergic to latex.',
    howToEnjoy: 'Enjoy chilled ripe papaya cubes with a squeeze of lime in the morning.',
  },
  {
    id: 'mango',
    name: 'Mango',
    aliases: ['mangoes', 'aam'],
    group: 'Fruits',
    serving: '1/2 to 1 cup fresh slices',
    nutrients: ['Beta-Carotene', 'Vitamin C', 'Vitamin E', 'Folate'],
    benefits:
      'Provides immune-boosting vitamins A and C, eye-protective carotenoids, and quick natural carbohydrates.',
    whoCanTake:
      'Safe for healthy children, adults, and active individuals when eaten in moderate portions.',
    whoCannotTake:
      'People with diabetes or insulin resistance (keep portion small and pair with protein/nuts), mango-skin/urushiol allergy, or IBS sensitive to excess fructose.',
    howToEnjoy: 'Pair 1/2 cup fresh mango with Greek yogurt or chia seeds to slow sugar absorption.',
  },
  {
    id: 'guava',
    name: 'Guava (Amrood)',
    aliases: ['amrood', 'guavas'],
    group: 'Fruits',
    serving: '1 medium guava',
    nutrients: ['Vitamin C', 'Dietary Fiber', 'Potassium', 'Lycopene'],
    benefits:
      'Contains more vitamin C per serving than oranges, supports gut regularity, and has a remarkably low glycemic index.',
    whoCanTake:
      'Excellent for people managing blood sugar, immunity, digestion, and weight balance.',
    whoCannotTake:
      'People with irritable bowel flare-ups or diverticulitis irritated by hard seeds can scoop out seeds or chew carefully; avoid unwashed skin.',
    howToEnjoy: 'Eat crisp whole guava slices with a pinch of black salt or roasted cumin.',
  },
  {
    id: 'berries',
    name: 'Blueberries & Strawberries',
    aliases: ['berry', 'blueberry', 'strawberry', 'raspberry', 'blackberry', 'jamun'],
    group: 'Fruits',
    serving: '3/4 to 1 cup fresh or frozen',
    nutrients: ['Anthocyanins', 'Vitamin C', 'Manganese', 'Fiber'],
    benefits:
      'Deeply pigmented anthocyanins support brain memory, blood vessel flexibility, and healthy blood sugar response.',
    whoCanTake:
      'Ideal for adults of all ages, people watching blood glucose, and heart/cognitive wellness routines.',
    whoCannotTake:
      'People with berry or salicylate allergies, or those with calcium-oxalate kidney stones (moderate blackberries/raspberries).',
    howToEnjoy: 'Mix into morning oats, plain yogurt, or freeze for a refreshing dessert.',
  },
  {
    id: 'watermelon',
    name: 'Watermelon',
    aliases: ['tarbooz', 'melon', 'muskmelon', 'cantaloupe'],
    group: 'Fruits',
    serving: '1 to 1.5 cups cubed',
    nutrients: ['92% Water', 'Lycopene', 'L-Citrulline', 'Vitamin A'],
    benefits:
      'Rapidly hydrates in hot weather, eases muscle soreness via citrulline, and delivers heart-friendly lycopene.',
    whoCanTake:
      'Great for hydration in summer, post-workout recovery, and low-calorie refreshment.',
    whoCannotTake:
      'People with diabetes (keep portions modest due to fast glucose absorption), severe kidney fluid restriction, or high-FODMAP IBS sensitivity.',
    howToEnjoy: 'Eat fresh chilled cubes mid-afternoon rather than right before bedtime.',
  },
  {
    id: 'kiwi',
    name: 'Kiwi',
    aliases: ['kiwis', 'kiwifruit'],
    group: 'Fruits',
    serving: '1 to 2 medium kiwis',
    nutrients: ['Vitamin C', 'Actinidin Enzyme', 'Vitamin K', 'Serotonin Precursors'],
    benefits:
      'Supports bowel regularity, boosts vitamin C levels, and helps improve sleep onset when eaten in the evening.',
    whoCanTake:
      'Helpful for adults with mild constipation, poor sleep quality, or low vitamin C intake.',
    whoCannotTake:
      'People with kiwi, latex, or birch-pollen allergies, or those on strict blood-thinning (warfarin) plans if intake fluctuates sharply.',
    howToEnjoy: 'Scoop out the flesh or eat peeled slices 1 hour before sleep.',
  },
  {
    id: 'grapes',
    name: 'Grapes & Raisins',
    aliases: ['grape', 'angoor', 'raisin', 'kishmish'],
    group: 'Fruits',
    serving: '1 cup fresh grapes (or 1 tbsp raisins)',
    nutrients: ['Resveratrol', 'Potassium', 'Vitamin K', 'Polyphenols'],
    benefits:
      'Red and black grape skins supply resveratrol and antioxidants that protect heart vessels and reduce inflammation.',
    whoCanTake:
      'Safe for most children (halved for toddlers) and adults seeking quick natural energy.',
    whoCannotTake:
      'People with uncontrolled diabetes (especially dried raisins), chronic kidney potassium restriction, or grape allergies; keep whole grapes away from toddlers (choking hazard).',
    howToEnjoy: 'Freeze washed seedless grapes for a sweet snack or add 1 tbsp raisins to oatmeal.',
  },
  {
    id: 'pineapple',
    name: 'Pineapple',
    aliases: ['ananas', 'pineapples'],
    group: 'Fruits',
    serving: '3/4 cup fresh chunks',
    nutrients: ['Bromelain Enzyme', 'Vitamin C', 'Manganese'],
    benefits:
      'Bromelain aids protein digestion and calms mild tissue swelling while vitamin C supports immunity.',
    whoCanTake:
      'Suitable for healthy adults after heavy protein meals or for refreshing vitamin C intake.',
    whoCannotTake:
      'People with GERD/acid reflux, mouth ulcers, bromelain/latex allergy, or those taking blood thinners (large supplemental bromelain interacts with anticoagulants).',
    howToEnjoy: 'Enjoy fresh pineapple chunks with mint leaves after lunch.',
  },
  {
    id: 'dates',
    name: 'Dates (Khajoor)',
    aliases: ['date', 'khajoor', 'medjool'],
    group: 'Fruits',
    serving: '2 small/medium dates daily',
    nutrients: ['Iron', 'Potassium', 'Natural Fiber', 'Copper'],
    benefits:
      'Provides quick healthy energy, supports hemoglobin/iron intake with meals, and helps relieve mild constipation.',
    whoCanTake:
      'Great for active individuals, underweight people, and natural sweetening in place of refined white sugar.',
    whoCannotTake:
      'People with diabetes or insulin resistance (limit to 1 date paired with nuts or avoid), or sulfite-sensitive individuals (check dried packaging).',
    howToEnjoy: 'Stuff 1–2 pitted dates with a walnut half or almond for balanced energy.',
  },
  {
    id: 'amla-lemon',
    name: 'Amla (Indian Gooseberry) & Lemon',
    aliases: ['amla', 'gooseberry', 'lemon', 'lime', 'nimbu'],
    group: 'Fruits',
    serving: '1 fresh amla or juice of 1/2 lemon',
    nutrients: ['Concentrated Vitamin C', 'Ellagic Acid', 'Polyphenols'],
    benefits:
      'Delivers exceptional antioxidant protection, enhances non-heme iron absorption, and supports skin and liver wellness.',
    whoCanTake:
      'Beneficial for general immunity, low iron absorption, and healthy metabolism.',
    whoCannotTake:
      'People with severe hyperacidity, gastric ulcers, tooth enamel erosion (rinse mouth with plain water after), or low blood sugar/bleeding disorders if taking concentrated amla extracts.',
    howToEnjoy: 'Squeeze fresh lemon onto cooked dal/greens or grate fresh amla into chutney.',
  },

  // VEGETABLES
  {
    id: 'spinach',
    name: 'Spinach & Leafy Greens (Palak)',
    aliases: ['palak', 'kale', 'methi', 'fenugreek leaves', 'amaranth', 'greens', 'lettuce'],
    group: 'Vegetables',
    serving: '1–2 cups raw or 1/2 cup cooked',
    nutrients: ['Iron', 'Folate', 'Magnesium', 'Vitamin K', 'Lutein'],
    benefits:
      'Supports blood pressure regulation via natural nitrates, nourishes red blood cell folate, and protects eye macula health.',
    whoCanTake:
      'Ideal for general adults, pregnant women (folate), blood-pressure management, and weight-conscious meal plans.',
    whoCannotTake:
      'People prone to calcium-oxalate kidney stones should limit raw spinach (prefer kale/lauki or cook and drain), and patients on warfarin (vitamin K) must keep leafy-green intake steady rather than spiking suddenly.',
    howToEnjoy: 'Lightly sauté with garlic and lemon juice so vitamin C boosts iron absorption.',
  },
  {
    id: 'broccoli',
    name: 'Broccoli & Cauliflower (Gobi)',
    aliases: ['cauliflower', 'gobi', 'cabbage', 'patta gobi', 'cruciferous'],
    group: 'Vegetables',
    serving: '1 cup lightly steamed florets',
    nutrients: ['Sulforaphane', 'Vitamin C', 'Vitamin K', 'Fiber'],
    benefits:
      'Cruciferous sulfur compounds support cellular detoxification pathways, heart health, and digestive fiber intake.',
    whoCanTake:
      'Great for everyday nutrition, blood sugar control, and cardiovascular prevention.',
    whoCannotTake:
      'People with IBS/bloating (start with small well-cooked portions), warfarin users (steady vitamin K), or untreated hypothyroidism if eating huge amounts raw (always cook lightly).',
    howToEnjoy: 'Steam for 4 minutes or roast with olive oil, cumin, and black pepper.',
  },
  {
    id: 'carrot',
    name: 'Carrot (Gajar)',
    aliases: ['carrots', 'gajar'],
    group: 'Vegetables',
    serving: '1 medium carrot or 1/2 cup cooked',
    nutrients: ['Beta-Carotene (Vitamin A)', 'Biotin', 'Vitamin K1', 'Fiber'],
    benefits:
      'Nourishes night vision and retina health, supports skin barrier repair, and feeds beneficial gut bacteria.',
    whoCanTake:
      'Safe and healthy for toddlers, pregnant women, seniors, and everyday snacks.',
    whoCannotTake:
      'Rare carrot/birch-pollen oral allergy; very excessive daily carrot juice can harmlessly tint skin orange (carotenemia).',
    howToEnjoy: 'Pair lightly cooked carrots with a drop of olive oil or ghee so fat-soluble beta-carotene absorbs well.',
  },
  {
    id: 'tomato',
    name: 'Tomato',
    aliases: ['tomatoes', 'tamatar'],
    group: 'Vegetables',
    serving: '1–2 medium tomatoes daily',
    nutrients: ['Lycopene', 'Vitamin C', 'Potassium', 'Folate'],
    benefits:
      'Cooked tomato lycopene supports heart and prostate health while potassium helps balance dietary sodium.',
    whoCanTake:
      'Beneficial for heart health, skin antioxidant defense, and everyday cooking.',
    whoCannotTake:
      'People with acid reflux (GERD), active mouth ulcers, nightshade sensitivity, or late-stage kidney disease requiring low-potassium diets.',
    howToEnjoy: 'Simmer into soups or curries with olive oil to multiply lycopene absorption.',
  },
  {
    id: 'cucumber-gourds',
    name: 'Cucumber & Bottle Gourd (Lauki)',
    aliases: ['kheera', 'lauki', 'bottle gourd', 'ridge gourd', 'turai', 'ash gourd', 'zucchini'],
    group: 'Vegetables',
    serving: '1 cup sliced or cooked',
    nutrients: ['95% Water', 'Potassium', 'Vitamin K', 'Gentle Soluble Fiber'],
    benefits:
      'Ultra-hydrating, soothing on the stomach, very low in calories, and gentle for blood pressure and digestion.',
    whoCanTake:
      'Safe for almost everyone including seniors, people with acidity, diabetes, and weight management goals.',
    whoCannotTake:
      'Never consume bitter-tasting bottle gourd (lauki) or bitter cucumber juice—bitterness signals toxic cucurbitacins that cause severe stomach illness; always taste a tiny piece raw first.',
    howToEnjoy: 'Eat crisp cucumber with mint-yogurt dip or stew lauki gently with cumin and moong dal.',
  },
  {
    id: 'bitter-gourd',
    name: 'Bitter Gourd (Karela)',
    aliases: ['karela', 'bitter melon'],
    group: 'Vegetables',
    serving: '1/2 cup cooked vegetable',
    nutrients: ['Charantin', 'Polypeptide-p', 'Vitamin C', 'Folate'],
    benefits:
      'Traditionally and clinically studied for helping support insulin sensitivity and healthy post-meal blood glucose.',
    whoCanTake:
      'Helpful as a cooked vegetable for adults supporting metabolic and blood-sugar wellness.',
    whoCannotTake:
      'Pregnant women (avoid large quantities/juice), people with G6PD deficiency (favism risk from seeds), and diabetics on insulin/sulfonylureas (monitor closely to prevent hypoglycemia).',
    howToEnjoy: 'Lightly salt, rinse, and stir-fry with onions and spices rather than drinking concentrated raw juice.',
  },
  {
    id: 'sweet-potato',
    name: 'Sweet Potato (Shakarkandi)',
    aliases: ['shakarkandi', 'yam', 'potato'],
    group: 'Vegetables',
    serving: '1 small baked/boiled sweet potato',
    nutrients: ['Beta-Carotene', 'Potassium', 'Resistant Starch', 'Vitamin B6'],
    benefits:
      'Supplies slow-release complex carbohydrates, gut-friendly fiber, and high vitamin A for immune barrier integrity.',
    whoCanTake:
      'Great for active people, children, and sustained energy without refined sugar crashes.',
    whoCannotTake:
      'People with advanced kidney disease (high potassium), oxalate kidney stones (moderate portions), or strict low-carb diabetes plans (eat smaller boiled portions cooled slightly).',
    howToEnjoy: 'Boil or roast with skin on, then season with lemon, roasted cumin, and chaat masala.',
  },
  {
    id: 'beetroot',
    name: 'Beetroot (Chukandar)',
    aliases: ['beets', 'chukandar', 'beet'],
    group: 'Vegetables',
    serving: '1/2 cup grated or roasted',
    nutrients: ['Dietary Nitrates', 'Betalains', 'Folate', 'Iron'],
    benefits:
      'Natural nitrates widen blood vessels to support healthy blood pressure and boost stamina during brisk walking or workouts.',
    whoCanTake:
      'Helpful for adults managing mildly elevated blood pressure, fatigue, and exercise endurance.',
    whoCannotTake:
      'People prone to calcium-oxalate kidney stones or low blood pressure/dizziness; note it can harmlessly turn urine or stool pinkish-red (beeturia).',
    howToEnjoy: 'Grate raw into yogurt raita or roast wedges with rosemary and olive oil.',
  },
  {
    id: 'okra-ladyfinger',
    name: 'Okra / Ladyfinger (Bhindi)',
    aliases: ['bhindi', 'okra', 'ladyfinger'],
    group: 'Vegetables',
    serving: '1 cup lightly cooked',
    nutrients: ['Mucilage Soluble Fiber', 'Folate', 'Vitamin C', 'Vitamin K'],
    benefits:
      'Gel-like soluble fiber slows sugar and cholesterol absorption in the gut while keeping bowel movements smooth.',
    whoCanTake:
      'Suitable for people managing diabetes, cholesterol, constipation, and pregnancy folate needs.',
    whoCannotTake:
      'People with calcium-oxalate kidney stones (moderate intake) or high-fructan IBS sensitivity should test small cooked portions.',
    howToEnjoy: 'Dry-sauté with minimal oil, turmeric, and coriander until crisp-tender.',
  },
  {
    id: 'garlic-ginger-onion',
    name: 'Garlic, Ginger & Onion',
    aliases: ['garlic', 'ginger', 'onion', 'lehsun', 'adrak', 'pyaz'],
    group: 'Vegetables',
    serving: '1–2 cloves garlic / 1 inch ginger daily',
    nutrients: ['Allicin', 'Gingerol', 'Quercetin', 'Prebiotic Inulin'],
    benefits:
      'Supports healthy blood lipids, calms nausea and mild throat irritation, and feeds beneficial prebiotic gut microbes.',
    whoCanTake:
      'Great daily culinary staples for heart, immune, and digestive support.',
    whoCannotTake:
      'People with severe GERD/heartburn, IBS sensitive to fructans (garlic/onion), bleeding disorders, or before scheduled surgery (avoid high-dose raw garlic/ginger supplements).',
    howToEnjoy: 'Crush garlic 10 minutes before light cooking to activate allicin, or steep fresh ginger slices in warm water.',
  },
  {
    id: 'bell-peppers',
    name: 'Bell Peppers (Capsicum)',
    aliases: ['capsicum', 'shimla mirch', 'pepper'],
    group: 'Vegetables',
    serving: '1 cup sliced',
    nutrients: ['Vitamin C', 'Vitamin A', 'Vitamin B6', 'Lutein'],
    benefits:
      'Red and yellow peppers pack abundant vitamin C and eye-protective carotenoids with very few calories.',
    whoCanTake:
      'Safe and healthy for nearly everyone, especially for immunity and low-calorie crunch.',
    whoCannotTake:
      'People with rare nightshade intolerance or raw-pepper indigestion should cook or peel them lightly.',
    howToEnjoy: 'Slice raw with hummus or stir-fry briefly with tofu, paneer, or beans.',
  },

  // NUTS & SEEDS
  {
    id: 'almonds',
    name: 'Almonds (Badam)',
    aliases: ['almond', 'badam'],
    group: 'Nuts & Seeds',
    serving: '8–10 soaked or dry-roasted almonds (approx. 20 g)',
    nutrients: ['Vitamin E', 'Magnesium', 'Monounsaturated Fats', 'Protein'],
    benefits:
      'Supports healthy cholesterol levels, stabilizes blood sugar between meals, and nourishes skin and nerve function.',
    whoCanTake:
      'Ideal for adults, students, pregnant women, and people managing diabetes or heart health.',
    whoCannotTake:
      'Anyone with tree-nut allergy, calcium-oxalate kidney stone history (limit almonds), or toddlers (never give whole nuts due to choking risk—use smooth paste).',
    howToEnjoy: 'Soak overnight and peel for gentle digestion, or pair dry-roasted almonds with fresh fruit.',
  },
  {
    id: 'walnuts',
    name: 'Walnuts (Akhrot)',
    aliases: ['walnut', 'akhrot'],
    group: 'Nuts & Seeds',
    serving: '4–5 walnut halves daily',
    nutrients: ['ALA Omega-3', 'Polyphenols', 'Copper', 'Melatonin'],
    benefits:
      'Richest nut source of plant omega-3 fats, supporting brain cognitive health, blood vessel flexibility, and lower inflammation.',
    whoCanTake:
      'Great for vegetarians/vegans needing omega-3s, older adults, and cardiovascular wellness.',
    whoCannotTake:
      'People with tree-nut allergies or active gallbladder/fat-malabsorption flare-ups; avoid whole nuts in young children under age 4.',
    howToEnjoy: 'Eat soaked or raw walnut halves in the morning or crumble over oats and salads.',
  },
  {
    id: 'peanuts',
    name: 'Peanuts (Mungfali)',
    aliases: ['peanut', 'mungfali', 'groundnut', 'peanut butter'],
    group: 'Nuts & Seeds',
    serving: '1 small handful (25 g) or 1 tbsp natural peanut butter',
    nutrients: ['Protein', 'Niacin (B3)', 'Resveratrol', 'Healthy Fats'],
    benefits:
      'Affordable, protein-rich legume-nut that provides lasting satiety, supports muscle maintenance, and keeps blood sugar steady.',
    whoCanTake:
      'Suitable for healthy adults, athletes, and budget-friendly protein plans.',
    whoCannotTake:
      'Strictly avoid if you have peanut allergy (can cause severe anaphylaxis); avoid stale/moldy peanuts (aflatoxin risk) and heavily salted/sugar-coated varieties.',
    howToEnjoy: 'Spread unsweetened 100% peanut butter on apple slices or toast.',
  },
  {
    id: 'cashews-pistachios',
    name: 'Cashews (Kaju) & Pistachios (Pista)',
    aliases: ['cashew', 'kaju', 'pistachio', 'pista'],
    group: 'Nuts & Seeds',
    serving: '15–20 unsalted pistachios or 6–8 cashews',
    nutrients: ['Copper', 'Zinc', 'Lutein', 'Vitamin B6'],
    benefits:
      'Pistachios support eye carotenoids and healthy blood sugar, while cashews supply copper and zinc for energy metabolism.',
    whoCanTake:
      'Healthy adults seeking nutrient-dense snacks in measured small portions.',
    whoCannotTake:
      'People with tree-nut allergies (especially cashew/pistachio cross-reactivity), kidney oxalate issues (cashews are higher in oxalates), or high blood pressure if salted.',
    howToEnjoy: 'Choose unsalted roasted pistachios in the shell to pace portion size naturally.',
  },
  {
    id: 'flaxseeds-chia',
    name: 'Flaxseeds (Alsi) & Chia Seeds',
    aliases: ['flax', 'flaxseed', 'alsi', 'chia', 'sabja'],
    group: 'Nuts & Seeds',
    serving: '1 tablespoon daily (ground flax or soaked chia)',
    nutrients: ['ALA Omega-3', 'Soluble Mucilage Fiber', 'Lignans', 'Calcium'],
    benefits:
      'Supports bowel regularity, lowers LDL cholesterol, smooths blood sugar spikes, and delivers plant-based omega-3s.',
    whoCanTake:
      'Great for heart health, constipation relief, hormone balance, and vegetarian omega-3 intake.',
    whoCannotTake:
      'Never swallow dry chia seeds followed by water (choking/esophageal blockage risk—always soak fully first); people with swallowing difficulties, bowel strictures, or blood thinners should use caution.',
    howToEnjoy: 'Soak 1 tbsp chia seeds in milk/water for 20+ minutes, or grind flaxseeds fresh to stir into curd or smoothies.',
  },
  {
    id: 'pumpkin-sunflower-sesame',
    name: 'Pumpkin, Sunflower & Sesame Seeds (Til)',
    aliases: ['pumpkin seeds', 'sunflower seeds', 'sesame', 'til', 'seeds'],
    group: 'Nuts & Seeds',
    serving: '1–2 tablespoons unsalted seeds daily',
    nutrients: ['Zinc', 'Magnesium', 'Calcium (Sesame)', 'Vitamin E'],
    benefits:
      'Pumpkin seeds bolster zinc for immunity and prostate health; sesame supplies bone-friendly calcium; sunflower boosts vitamin E.',
    whoCanTake:
      'Excellent for bone health, sleep magnesium intake, immunity, and plant-based mineral density.',
    whoCannotTake:
      'People with sesame or seed allergies (sesame is a major allergen) or acute diverticulitis flare-ups if advised to temporarily avoid small seeds.',
    howToEnjoy: 'Lightly toast and sprinkle over soups, salads, or morning porridge.',
  },

  // PULSES & LEGUMES
  {
    id: 'moong-masoor-lentils',
    name: 'Moong Dal & Red Lentils (Masoor)',
    aliases: ['lentils', 'dal', 'moong', 'masoor', 'toor', 'arhar', 'pulse', 'pulses'],
    group: 'Pulses & Legumes',
    serving: '1/2 to 1 cup cooked dal daily',
    nutrients: ['Plant Protein', 'Soluble Fiber', 'Folate', 'Iron'],
    benefits:
      'Easy-to-digest protein that steadies blood glucose, lowers cholesterol, and supports muscle and red-blood-cell maintenance.',
    whoCanTake:
      'Ideal daily staple for vegetarians, children, recovering patients (moong khichdi), diabetics, and heart-healthy diets.',
    whoCannotTake:
      'People with rare legume/lentil allergy, active gout flare-ups if consuming huge amounts of purines (moderate portions are usually fine), or severe bloating/IBS if unsoaked.',
    howToEnjoy: 'Soak for 30 minutes, cook thoroughly with turmeric, ginger, and cumin, and finish with lemon juice.',
  },
  {
    id: 'chickpeas',
    name: 'Chickpeas (Chana / Kabuli & Kala Chana)',
    aliases: ['chickpea', 'chana', 'garbanzo', 'hummus', 'besan'],
    group: 'Pulses & Legumes',
    serving: '1/2 to 3/4 cup cooked',
    nutrients: ['Protein', 'Dietary Fiber', 'Manganese', 'Folate'],
    benefits:
      'High fiber and protein keep appetite satisfied for hours, support gut health, and prevent sharp post-meal blood sugar rises.',
    whoCanTake:
      'Great for diabetes meal plans, weight management, and plant-based strength building.',
    whoCannotTake:
      'People with FODMAP-sensitive IBS (can cause gas if unsoaked—rinse well and start with small amounts) or legume allergy.',
    howToEnjoy: 'Sprout kala chana, simmer with tomatoes and spices, or blend into smooth hummus.',
  },
  {
    id: 'rajma-black-beans',
    name: 'Kidney Beans (Rajma) & Black Beans',
    aliases: ['rajma', 'kidney beans', 'black beans', 'beans', 'lobia', 'black-eyed peas'],
    group: 'Pulses & Legumes',
    serving: '1/2 cup well-cooked beans',
    nutrients: ['Plant Protein', 'Resistant Starch', 'Iron', 'Potassium'],
    benefits:
      'Rich in prebiotic fibers that nourish beneficial colon bacteria, support heart health, and provide steady slow-burning energy.',
    whoCanTake:
      'Healthy adults, active individuals, and people seeking meat-free iron and protein.',
    whoCannotTake:
      'NEVER eat raw or undercooked kidney beans (phytohemagglutinin toxin causes severe vomiting—always soak, discard soaking water, and boil thoroughly); limit in severe kidney potassium restriction.',
    howToEnjoy: 'Soak overnight, pressure-cook until completely soft, and pair with brown rice for complete amino acids.',
  },
  {
    id: 'soybeans-tofu',
    name: 'Soybeans, Edamame & Tofu',
    aliases: ['soy', 'soybean', 'soya', 'tofu', 'edamame', 'tempeh'],
    group: 'Pulses & Legumes',
    serving: '100 g tofu or 1/2 cup cooked edamame',
    nutrients: ['Complete Plant Protein', 'Isoflavones', 'Calcium', 'Iron'],
    benefits:
      'Supplies all nine essential amino acids, supports muscle repair, and helps lower LDL cholesterol when replacing saturated fats.',
    whoCanTake:
      'Excellent for vegetarians, vegans, older adults preserving muscle, and heart-healthy eating.',
    whoCannotTake:
      'People with soy allergy; individuals taking levothyroxine (thyroid medication) should separate soy intake by at least 3–4 hours from their morning pill.',
    howToEnjoy: 'Pan-sear firm tofu with ginger, garlic, and colorful vegetables.',
  },

  // WHOLE GRAINS
  {
    id: 'oats',
    name: 'Rolled & Steel-Cut Oats',
    aliases: ['oat', 'oatmeal', 'oats', 'daliya'],
    group: 'Whole Grains',
    serving: '1/2 cup dry oats (approx. 40 g)',
    nutrients: ['Beta-Glucan Fiber', 'B Vitamins', 'Manganese', 'Iron'],
    benefits:
      'Clinically proven beta-glucan fiber binds cholesterol in the digestive tract and blunts morning blood-sugar spikes.',
    whoCanTake:
      'Ideal for heart health, cholesterol reduction, diabetes-friendly breakfasts, and gentle digestion.',
    whoCannotTake:
      'People with celiac disease must buy certified gluten-free oats (due to cross-contamination); people with rare oat protein sensitivity (avenin) should avoid.',
    howToEnjoy: 'Cook with milk or water and top with soaked chia seeds, cinnamon, and berries.',
  },
  {
    id: 'millets',
    name: 'Millets (Ragi, Jowar, Bajra & Foxtail)',
    aliases: ['millet', 'ragi', 'jowar', 'bajra', 'foxtail', 'kangni', 'kutki'],
    group: 'Whole Grains',
    serving: '1/2 to 3/4 cup cooked or 1–2 millet rotis',
    nutrients: ['Calcium (Ragi)', 'Iron', 'Magnesium', 'Slow-Digesting Fiber'],
    benefits:
      'Naturally gluten-free ancient grains with a low-to-moderate glycemic index; ragi is exceptionally rich in bone-building calcium.',
    whoCanTake:
      'Great for gluten-free diets, diabetes management, bone strength (ragi), and sustained energy.',
    whoCannotTake:
      'People with hypothyroidism should avoid eating excessive raw/uncooked pearl millet (bajra) daily and vary grains; introduce slowly with plenty of water if unused to high fiber.',
    howToEnjoy: 'Make warm ragi porridge, jowar bhakri, or mixed millet khichdi with vegetables.',
  },
  {
    id: 'brown-rice',
    name: 'Brown Rice & Red/Hand-Pounded Rice',
    aliases: ['brown rice', 'rice', 'chawal', 'red rice', 'black rice'],
    group: 'Whole Grains',
    serving: '1/2 to 1 cup cooked',
    nutrients: ['Manganese', 'Selenium', 'B Vitamins', 'Bran Fiber'],
    benefits:
      'Retains the nutrient-rich bran and germ layers, offering steadier energy and more magnesium than polished white rice.',
    whoCanTake:
      'Safe everyday gluten-free grain for healthy adults and balanced dal-rice meals.',
    whoCannotTake:
      'People with very sensitive digestion or acute diarrhea (temporarily switch to soft white rice/khichdi) or strict carb-restricted diets (keep portion to 1/2 cup).',
    howToEnjoy: 'Soak for 30 minutes before cooking for softer texture and pair with dal and leafy greens.',
  },
  {
    id: 'quinoa',
    name: 'Quinoa',
    aliases: ['quinoa', 'keenwa'],
    group: 'Whole Grains',
    serving: '1/2 to 3/4 cup cooked',
    nutrients: ['Complete Protein', 'Lysine', 'Magnesium', 'Iron'],
    benefits:
      'Naturally gluten-free seed-grain containing all essential amino acids, supporting steady blood sugar and muscle recovery.',
    whoCanTake:
      'Great for celiac/gluten-free diets, vegetarians, and weight-balanced lunch bowls.',
    whoCannotTake:
      'Rinse thoroughly before cooking to remove bitter saponins that can irritate sensitive stomachs; avoid if allergic to saponins/chenopodium family.',
    howToEnjoy: 'Rinse well, simmer in vegetable broth, and toss with roasted vegetables and chickpeas.',
  },
  {
    id: 'whole-wheat-barley',
    name: 'Whole Wheat (Atta) & Barley (Jau)',
    aliases: ['wheat', 'atta', 'roti', 'chapati', 'barley', 'jau', 'whole wheat'],
    group: 'Whole Grains',
    serving: '1–2 whole-wheat rotis or 1/2 cup cooked barley',
    nutrients: ['Insoluble & Beta-Glucan Fiber', 'B Vitamins', 'Selenium', 'Zinc'],
    benefits:
      'Whole wheat prevents constipation and supports gut bulk; barley provides cholesterol-lowering beta-glucan fiber.',
    whoCanTake:
      'Safe staple energy source for healthy children and adults without gluten sensitivity.',
    whoCannotTake:
      'Strictly avoid in celiac disease, wheat allergy, or non-celiac gluten sensitivity (choose millets, rice, or quinoa instead).',
    howToEnjoy: 'Use unrefined whole-grain chakki atta for chapatis or add pearl barley to vegetable soups.',
  },
];

const SYNONYM_KEYWORDS: Array<{ match: string[]; group: FoodGroup; label: string }> = [
  {
    match: [
      'fruit', 'berry', 'melon', 'pear', 'peach', 'plum', 'cherry', 'cherries', 'fig', 'figs',
      'apricot', 'lychee', 'litchi', 'dragon fruit', 'passion fruit', 'avocado', 'chikoo', 'sapota',
      'custard apple', 'sitaphal', 'jackfruit', 'persimmon', 'nectarine', 'cranberry', 'blackberry',
      'grapefruit', 'starfruit', 'jamun', 'ber', 'mulberry',
    ],
    group: 'Fruits',
    label: 'Fresh Fruit',
  },
  {
    match: [
      'vegetable', 'veggie', 'gourd', 'spinach', 'leaf', 'greens', 'radish', 'mooli', 'turnip',
      'shalgam', 'eggplant', 'brinjal', 'baingan', 'zucchini', 'pumpkin', 'kaddu', 'squash',
      'cabbage', 'lettuce', 'celery', 'asparagus', 'artichoke', 'mushroom', 'peas', 'matar',
      'corn', 'bhutta', 'capsicum', 'potato', 'aloo', 'taro', 'arbi', 'yam', 'drumstick', 'moringa',
      'tinda', 'parwal', 'pointed gourd', 'snake gourd',
    ],
    group: 'Vegetables',
    label: 'Fresh Vegetable',
  },
  {
    match: [
      'nut', 'nuts', 'seed', 'seeds', 'hazelnut', 'macadamia', 'pecan', 'brazil nut', 'pine nut',
      'chilgoza', 'makhana', 'fox nut', 'lotus seed', 'hemp', 'melon seed', 'magaz', 'chestnut',
    ],
    group: 'Nuts & Seeds',
    label: 'Nut or Seed',
  },
  {
    match: [
      'pulse', 'pulses', 'dal', 'dahl', 'bean', 'beans', 'lentil', 'lentils', 'gram', 'urad',
      'moth', 'kulthi', 'horse gram', 'masoor', 'toor', 'moong', 'chana', 'cowpea', 'fava',
      'pigeon pea', 'split pea', 'mung', 'lupin',
    ],
    group: 'Pulses & Legumes',
    label: 'Pulse or Legume',
  },
  {
    match: [
      'grain', 'grains', 'cereal', 'millet', 'rice', 'wheat', 'rye', 'spelt', 'buckwheat',
      'kuttu', 'amaranth', 'rajgira', 'sorghum', 'maize', 'barley', 'oat', 'farro', 'bulgur',
      'semolina', 'suji', 'rava', 'poha',
    ],
    group: 'Whole Grains',
    label: 'Whole Grain',
  },
];

export const GROUP_TEMPLATES: Record<
  FoodGroup,
  {
    nutrients: string[];
    serving: string;
    benefits: (foodName: string) => string;
    whoCanTake: (foodName: string) => string;
    whoCannotTake: (foodName: string) => string;
    howToEnjoy: (foodName: string) => string;
  }
> = {
  Fruits: {
    nutrients: ['Vitamin C', 'Potassium', 'Dietary Fiber', 'Plant Polyphenols'],
    serving: '1 medium fruit or 1 cup fresh cut pieces daily',
    benefits: (name) =>
      `${name} supplies natural hydration, antioxidant vitamins, and soluble fiber that support immune defense, digestive regularity, and heart health.`,
    whoCanTake: () =>
      'Suitable for most healthy children, adults, pregnant women, and active individuals as part of 2–3 daily fruit servings.',
    whoCannotTake: (name) =>
      `People with specific fruit/pollen allergies or fructose-sensitive IBS should test small portions; individuals with diabetes should avoid juices and pair ${name} with protein or nuts, and chronic kidney patients should verify potassium limits.`,
    howToEnjoy: (name) =>
      `Wash thoroughly and enjoy ${name} fresh and whole rather than juiced so you retain all blood-sugar-buffering fiber.`,
  },
  Vegetables: {
    nutrients: ['Dietary Fiber', 'Potassium', 'Folate', 'Phytonutrients'],
    serving: '1–2 cups raw or 1/2–1 cup lightly cooked per meal',
    benefits: (name) =>
      `${name} delivers low-calorie micronutrients, gut-nourishing fiber, and protective plant antioxidants that support healthy blood pressure, digestion, and metabolic balance.`,
    whoCanTake: () =>
      'Safe and beneficial for nearly everyone, including adults managing weight, blood pressure, cholesterol, or blood sugar.',
    whoCannotTake: (name) =>
      `People with IBS/bloating should cook ${name} thoroughly instead of eating large raw servings; individuals on blood thinners (warfarin) should keep dark-green intake consistent, and those with oxalate kidney stones or kidney potassium limits should check specific guidance.`,
    howToEnjoy: (name) =>
      `Lightly steam, roast, or stir-fry ${name} with a teaspoon of healthy oil (olive or mustard oil) and mild spices for optimal nutrient absorption.`,
  },
  'Nuts & Seeds': {
    nutrients: ['Healthy Unsaturated Fats', 'Plant Protein', 'Magnesium', 'Vitamin E'],
    serving: '1 small handful (20–30 g) or 1–2 tbsp unsalted daily',
    benefits: (name) =>
      `${name} provides concentrated heart-healthy fats, plant protein, magnesium, and antioxidants that promote long-lasting satiety, brain support, and healthy cholesterol.`,
    whoCanTake: () =>
      'Great for healthy adults, vegetarians, active people, and individuals looking to stabilize blood sugar between meals.',
    whoCannotTake: (name) =>
      `Strictly avoid ${name} if you have a tree-nut, peanut, or seed allergy; keep whole nuts away from children under 4 (choking risk), choose unsalted forms for high blood pressure, and moderate portions if prone to oxalate kidney stones or calorie excess.`,
    howToEnjoy: (name) =>
      `Choose raw, soaked, or dry-roasted unsalted ${name} and pair with fresh fruit or plain yogurt.`,
  },
  'Pulses & Legumes': {
    nutrients: ['Plant Protein', 'Soluble Fiber', 'Iron', 'Folate'],
    serving: '1/2 to 1 cup soaked and thoroughly cooked daily',
    benefits: (name) =>
      `${name} offers slow-digesting complex carbohydrates, plant protein, and prebiotic fiber that support muscle repair, cholesterol control, and steady post-meal blood sugar.`,
    whoCanTake: () =>
      'Ideal daily protein staple for vegetarians, vegans, diabetics, heart-conscious adults, and growing families.',
    whoCannotTake: (name) =>
      `Always soak and cook ${name} thoroughly—never eat raw beans; people with legume allergies, FODMAP-sensitive IBS (rinse well and start small), or active gout flares should moderate intake, and severe kidney disease patients should check phosphorus/potassium targets.`,
    howToEnjoy: (name) =>
      `Soak before boiling with ginger, cumin, and turmeric, then add a squeeze of lemon juice to improve mineral absorption.`,
  },
  'Whole Grains': {
    nutrients: ['Complex Carbohydrates', 'Bran Fiber', 'B Vitamins', 'Magnesium'],
    serving: '1/2 to 1 cup cooked (or 1–2 whole-grain rotis) per meal',
    benefits: (name) =>
      `${name} preserves natural bran and germ nutrients, giving steadier energy, smoother bowel regularity, and better metabolic and heart protection than refined flours.`,
    whoCanTake: () =>
      'Beneficial for children, active adults, and everyday balanced meals supporting sustained energy and gut health.',
    whoCannotTake: (name) =>
      `People with celiac disease or gluten intolerance must avoid gluten grains (wheat, barley, rye) and stick to naturally gluten-free grains like millets, rice, or quinoa; people managing blood sugar should keep ${name} to measured portions paired with vegetables and protein.`,
    howToEnjoy: (name) =>
      `Pair ${name} with protein-rich dal, curd, or vegetables to create a balanced, slow-release meal.`,
  },
};

export function searchHealthyFoods(rawQuery: string, selectedGroup: 'All' | FoodGroup): {
  matches: HealthyFoodItem[];
  detectedGroup: FoodGroup | null;
} {
  const q = rawQuery.trim().toLowerCase();
  const baseList =
    selectedGroup === 'All'
      ? HEALTHY_FOODS_CATALOG
      : HEALTHY_FOODS_CATALOG.filter((item) => item.group === selectedGroup);

  if (!q) {
    return { matches: baseList, detectedGroup: null };
  }

  const tokens = q.split(/\s+/).filter(Boolean);

  // Score matches so exact name/alias matches float to top
  const scored = baseList
    .map((item) => {
      const nameLower = item.name.toLowerCase();
      const aliasHit = item.aliases.some((a) => a.toLowerCase() === q || a.toLowerCase().includes(q));
      const fullText = `${item.name} ${item.aliases.join(' ')} ${item.group} ${item.nutrients.join(' ')} ${item.benefits} ${item.whoCanTake} ${item.whoCannotTake}`.toLowerCase();

      const allTokensMatch = tokens.every((t) => fullText.includes(t));
      if (!allTokensMatch) return null;

      let rank = 1;
      if (nameLower === q || item.aliases.some((a) => a.toLowerCase() === q)) rank = 4;
      else if (nameLower.includes(q) || aliasHit) rank = 3;
      else if (tokens.some((t) => nameLower.includes(t))) rank = 2;

      return { item, rank };
    })
    .filter((entry): entry is { item: HealthyFoodItem; rank: number } => entry !== null)
    .sort((a, b) => b.rank - a.rank);

  if (scored.length > 0) {
    return { matches: scored.map((s) => s.item), detectedGroup: scored[0].item.group };
  }

  // Try matching across ALL groups if user typed a food while filtered to another tab
  if (selectedGroup !== 'All') {
    const crossGroup = HEALTHY_FOODS_CATALOG.filter((item) => {
      const fullText = `${item.name} ${item.aliases.join(' ')} ${item.nutrients.join(' ')}`.toLowerCase();
      return tokens.every((t) => fullText.includes(t));
    });
    if (crossGroup.length > 0) {
      return { matches: crossGroup, detectedGroup: crossGroup[0].group };
    }
  }

  // Classify custom unseen fruit/vegetable/nut/pulse/grain term
  let detectedGroup: FoodGroup | null = selectedGroup !== 'All' ? selectedGroup : null;
  if (!detectedGroup) {
    for (const rule of SYNONYM_KEYWORDS) {
      if (rule.match.some((kw) => q.includes(kw) || kw.includes(q))) {
        detectedGroup = rule.group;
        break;
      }
    }
  }

  return { matches: [], detectedGroup };
}
