import menuJson from './menu.json';
import { calculatePersonsPrice, PersonsPricingConfig } from '../utils/personsPricing';

import chineseChowMeinImg from '../assets/images/chinese_chow_mein_1797620311950.jpg';
import chineseManchurianImg from '../assets/images/chinese_manchurian_rice_1797621686385.jpg';
import chineseKungPaoImg from '../assets/images/chinese_kung_pao_1797629380716.jpg';
import chineseChilliDryImg from '../assets/images/chinese_chilli_dry.jpg';
import chineseBlackPepperImg from '../assets/images/chinese_black_pepper.jpg';
import chineseCashewNutsImg from '../assets/images/chinese_cashew_nuts.jpg';
import soupHotSourImg from '../assets/images/soup_hot_sour_1797620881127.jpg';
import soupChickenCornImg from '../assets/images/soup_chicken_corn_1797629380178.jpg';

import heroPizzaImg from '../assets/images/hero_pizza_pull_1797620310137.jpg';
import pastaAlfredoImg from '../assets/images/pasta_creamy_alfredo_1797620880704.jpg';
import pastaRedImg from '../assets/images/pasta_chicken_arrabbiata_1797629378724.jpg';
import pizzaTikkaImg from '../assets/images/pizza_chicken_tikka_1797620310363.jpg';
import pizzaCheelaImg from '../assets/images/pizza_cheela_special_1797620310964.jpg';
import pizzaBbqImg from '../assets/images/pizza_crown_crust_bbq_1797621685273.jpg';
import pizzaFajitaImg from '../assets/images/pizza_fajita_sicilian_1797621684627.jpg';
import pizzaPepperoniImg from '../assets/images/pizza_hot_pepperoni_1797621685212.jpg';
import pizzaMalaiImg from '../assets/images/pizza_malai_boti_1797621684359.jpg';
import burgerZingerImg from '../assets/images/burger_zinger_1797620311908.jpg';
import burgerPattyImg from '../assets/images/burger_chicken_patty.jpg';
import wrapTikkaImg from '../assets/images/wrap_smoky_tikka_1797620881028.jpg';
import wrapZingerImg from '../assets/images/wrap_chicken_zinger.jpg';
import friesRegularImg from '../assets/images/fries_regular.jpg';
import friesLoadedImg from '../assets/images/fries_loaded_cheese_1797620881187.jpg';
import starterWingsImg from '../assets/images/starter_crispy_wings_1797620881267.jpg';
import starterNuggetsImg from '../assets/images/starter_chicken_nuggets.jpg';
import starterStripsImg from '../assets/images/starter_chicken_strips.jpg';
import starterCheeseSticksImg from '../assets/images/starter_cheese_sticks_1797629379969.jpg';
import dealLoadedFeastImg from '../assets/images/deal_loaded_feast.jpg';
import dealWeBoxImg from '../assets/images/deal_we_box.jpg';
import dealGatheringFourImg from '../assets/images/deal_gathering_four.jpg';
import dealMyboxPizzaImg from '../assets/images/deal_mybox_pizza.jpg';
import dealTooLoadedTwoImg from '../assets/images/deal_too_loaded_two.jpg';
import pizzaHalfNHalfImg from '../assets/images/pizza_half_n_half.jpg';
import pizzaVeggieImg from '../assets/images/pizza_veggie.jpg';
import pizzaHawaiianImg from '../assets/images/pizza_hawaiian.jpg';
import dealTwoPizzasImg from '../assets/images/deal_two_pizzas.jpg';
import dealBigTableImg from '../assets/images/deal_big_table_four_pizzas.jpg';
import dealPizzaNWingsImg from '../assets/images/deal_pizza_n_wings.jpg';
import dealPizzaWithDrinkImg from '../assets/images/deal_pizza_with_drink.jpg';
import dealLoadedDuoImg from '../assets/images/deal_loaded_duo.jpg';
import dealMeltzDuoImg from '../assets/images/deal_meltz_duo.jpg';
import chickenAndChipsImg from '../assets/images/chicken_and_chips.jpg';
import dealMyboxMeltzImg from '../assets/images/deal_mybox_meltz.jpg';
import dealMyboxRollsImg from '../assets/images/deal_mybox_rolls.jpg';
import wings4Img from '../assets/images/wings_4pcs.jpg';
import wings12Img from '../assets/images/wings_12pcs.jpg';
import kickers4Img from '../assets/images/kickers_4pcs.jpg';
import kickers12Img from '../assets/images/kickers_12pcs.jpg';
import strips6Img from '../assets/images/strips_6pcs.jpg';
import strips8Img from '../assets/images/strips_8pcs.jpg';
import lavaCake2Img from '../assets/images/lava_cake_2pcs.jpg';
import lavaCake3Img from '../assets/images/lava_cake_3pcs.jpg';
import bevMintImg from '../assets/images/bev_mint_margarita_1797620882669.jpg';
import bevWaterSmallImg from '../assets/images/bev_mineral_water_small.jpg';
import dessertLavaImg from '../assets/images/dessert_lava_cake.jpg';
import dessertCinnaImg from '../assets/images/dessert_cinna_bites.jpg';
import breadGarlicImg from '../assets/images/bread_garlic_cheesy.jpg';
import meltzFoldImg from '../assets/images/meltz_cheesy_fold.jpg';
import dipsTrioImg from '../assets/images/dips_sauces_trio.jpg';
import drinksSodaImg from '../assets/images/drinks_chilled_soda.jpg';

export type CategoryId =
  | 'chinese-specialties'
  | 'chinese-soups'
  | 'pasta'
  | 'classic-flavors'
  | 'favorite-flavors'
  | 'premium-flavors'
  | 'super-loaded-pizzas'
  | 'half-n-half'
  | 'loaded-feast'
  | 'daily-deals'
  | 'duo-deals'
  | 'epic-singles'
  | 'epic-doubles'
  | 'gathering-deals'
  | 'premium-deals'
  | 'we-box'
  | 'classic-loaded-pizza-rolls'
  | 'favorite-loaded-pizza-rolls'
  | 'fries'
  | 'breads'
  | 'chicken-corner'
  | 'mybox-pizza'
  | 'mybox-meltz'
  | 'mybox-pizza-rolls'
  | 'meltz-favorite'
  | 'meltz-premium'
  | 'desserts'
  | 'dips'
  | 'drinks';

export type ItemBadge = 'new' | 'hot' | 'best_seller' | 'vegetarian';

export type OrderType = 'delivery' | 'takeaway' | 'dine-in';

export type PageView = 'home' | 'menu' | 'deals' | 'about' | 'contact' | 'admin';

export type SpiceLevel = 0 | 1 | 2 | 3;

export interface SpiceMeta {
  level: SpiceLevel;
  label: string;
  shortLabel: string;
  accent: string;
  badgeText: string;
}

export const SPICE_LEVELS: SpiceMeta[] = [
  {
    level: 0,
    label: 'Mild',
    shortLabel: 'Mild',
    accent: '#00C48C',
    badgeText: '#141414',
  },
  {
    level: 1,
    label: 'Desi Kick',
    shortLabel: 'Kick',
    accent: '#FFD400',
    badgeText: '#141414',
  },
  {
    level: 2,
    label: 'Fiery',
    shortLabel: 'Fiery',
    accent: '#FF6B1A',
    badgeText: '#FFFFFF',
  },
  {
    level: 3,
    label: 'Extra Hot',
    shortLabel: 'Hot',
    accent: '#FF3B1D',
    badgeText: '#FFFFFF',
  },
];

export interface ProductVariant {
  id: string;
  label: string;
  shortLabel?: string;
  price: number;
}

export interface AddonOption {
  id: string;
  label: string;
  price: number;
}

export type DietaryTag =
  | 'Veg'
  | 'High-Protein'
  | 'Gluten-Free'
  | 'Bestseller'
  | 'New';

export interface ItemNutrition {
  kcal: number;
  protein_g: number;
  carbs_g: number;
  fat_g: number;
}

export type ImageCropPosition = 'center' | 'top' | 'bottom';
export type ImageSurface = 'dark' | 'light';

export interface MenuItem {
  id: string;
  name: string;
  category: CategoryId;
  description: string;
  image?: string;
  imagePosition?: ImageCropPosition;
  imageSurface?: ImageSurface;
  artKey: string;
  variants: ProductVariant[];
  defaultVariantId: string;
  compareAtPrice?: number;
  available?: boolean;
  badges?: ItemBadge[];
  dietaryTags?: DietaryTag[];
  nutrition?: ItemNutrition;
  featured?: boolean;
  popular?: boolean;
  badge?: string;
  spicyLevel?: SpiceLevel;
  vegetarian?: boolean;
  prepTime: string;
  serves?: string;
  addons?: AddonOption[];
  personsPricing?: PersonsPricingConfig;
}

export interface DealItem {
  id: string;
  dealNumber: number;
  title: string;
  subtitle?: string;
  description: string;
  itemsIncluded: string[];
  price: number;
  originalWorth: number;
  badgeColor: 'red' | 'amber';
  image?: string;
  imagePosition?: ImageCropPosition;
  imageSurface?: ImageSurface;
  artKey: string;
  featured?: boolean;
  pizzaSlots?: number;
  drinkSlot?: boolean;
}

export interface CartItem {
  cartId: string;
  type: 'product' | 'deal';
  itemId: string;
  name: string;
  variantLabel: string;
  unitPrice: number;
  quantity: number;
  image?: string;
  imagePosition?: ImageCropPosition;
  imageSurface?: ImageSurface;
  artKey: string;
  addons?: AddonOption[];
  note?: string;
  selectedFlavors?: string[];
  selectedPersons?: number;
  pricePerPerson?: number;
}

export interface OrderRecord {
  orderNumber: string;
  createdAt: string;
  orderType: OrderType;
  branch: string;
  tableId?: string;
  tableLabel?: string;
  customerName: string;
  phone: string;
  address?: string;
  landmark?: string;
  paymentMethod: 'cod' | 'easypaisa' | 'jazzcash' | 'card';
  items: CartItem[];
  subtotal: number;
  deliveryCharge: number;
  total: number;
  notes?: string;
}

export const BRAND_LOGO_URL = '/assets/cheela-logo-transparent.png';

export const RESTAURANT_INFO = {
  name: 'Cheela Fusion',
  tagline: 'Handcrafted Pizzas, Meltz & Loaded Sides',
  locationTag: "Faisalabad's Pizza & Sides Kitchen",
  city: 'Faisalabad',
  serviceModes: 'Dine In | Takeaway | Home Delivery',
  whatsappDisplay: '+92 339 0007107',
  whatsappNumber: '923390007107',
  email: 'hello@cheelafusion.pk',
  instagram: '@CheelaFusion',
  socialPlatforms: ['Instagram', 'Facebook', 'TikTok'],
  deliveryCharge: 100,
  hours: 'Daily: 12:00 PM – 2:00 AM',
  branches: [
    {
      id: 'gatwala',
      name: 'Faisalabad — Gatwala Hub',
      shortName: 'Gatwala Hub',
      address: 'Main Sheikhupura Road, Gatwala Commercial Hub, Faisalabad',
      phone: '+92 339 0007107',
      deliveryTime: '30–40 min',
      mapCoords: '31.4697° N, 73.2044° E',
    },
    {
      id: 'civil-lines',
      name: 'Faisalabad — Civil Lines',
      shortName: 'Civil Lines',
      address: 'Near Sitara Tower, Club Road, Civil Lines, Faisalabad',
      phone: '+92 339 0007107',
      deliveryTime: '25–35 min',
      mapCoords: '31.4254° N, 73.0906° E',
    },
  ],
};

export const HERO_PIZZA_IMAGE = heroPizzaImg;

export const PHOTO_ASSETS: Record<string, string> = {
  chinese_chow_mein: chineseChowMeinImg,
  chinese_manchurian: chineseManchurianImg,
  chinese_kung_pao: chineseKungPaoImg,
  chinese_chilli_dry: chineseChilliDryImg,
  chinese_black_pepper: chineseBlackPepperImg,
  chinese_cashew_nuts: chineseCashewNutsImg,
  soup_hot_sour: soupHotSourImg,
  soup_chicken_corn: soupChickenCornImg,
  hero_pizza: heroPizzaImg,
  pasta_alfredo: pastaAlfredoImg,
  pasta_red: pastaRedImg,
  pizza_tikka: pizzaTikkaImg,
  pizza_cheela: pizzaCheelaImg,
  pizza_bbq: pizzaBbqImg,
  pizza_fajita: pizzaFajitaImg,
  pizza_pepperoni: pizzaPepperoniImg,
  pizza_malai: pizzaMalaiImg,
  burger_zinger: burgerZingerImg,
  burger_patty: burgerPattyImg,
  wrap_tikka: wrapTikkaImg,
  wrap_zinger: wrapZingerImg,
  fries_regular: friesRegularImg,
  fries_loaded: friesLoadedImg,
  starter_wings: starterWingsImg,
  starter_nuggets: starterNuggetsImg,
  starter_strips: starterStripsImg,
  starter_cheese_sticks: starterCheeseSticksImg,
  deal_family: dealGatheringFourImg,
  deal_burger: dealMyboxPizzaImg,
  deal_loaded_feast: dealLoadedFeastImg,
  deal_we_box: dealWeBoxImg,
  deal_gathering_four: dealGatheringFourImg,
  deal_mybox_pizza: dealMyboxPizzaImg,
  deal_too_loaded_two: dealTooLoadedTwoImg,
  pizza_half_n_half: pizzaHalfNHalfImg,
  pizza_veggie: pizzaVeggieImg,
  pizza_hawaiian: pizzaHawaiianImg,
  deal_two_pizzas: dealTwoPizzasImg,
  deal_big_table: dealBigTableImg,
  deal_pizza_n_wings: dealPizzaNWingsImg,
  deal_pizza_with_drink: dealPizzaWithDrinkImg,
  deal_loaded_duo: dealLoadedDuoImg,
  deal_meltz_duo: dealMeltzDuoImg,
  chicken_and_chips: chickenAndChipsImg,
  deal_mybox_meltz: dealMyboxMeltzImg,
  deal_mybox_rolls: dealMyboxRollsImg,
  wings_4pcs: wings4Img,
  wings_12pcs: wings12Img,
  kickers_4pcs: kickers4Img,
  kickers_12pcs: kickers12Img,
  strips_6pcs: strips6Img,
  strips_8pcs: strips8Img,
  lava_cake_2pcs: lavaCake2Img,
  lava_cake_3pcs: lavaCake3Img,
  bev_mint: bevMintImg,
  bev_water_small: bevWaterSmallImg,
  dessert_lava: dessertLavaImg,
  dessert_cinna: dessertCinnaImg,
  bread_garlic: breadGarlicImg,
  meltz_fold: meltzFoldImg,
  dips_trio: dipsTrioImg,
  drinks_soda: drinksSodaImg,
};

export interface CategoryMeta {
  id: CategoryId;
  label: string;
  heading: string;
  tagline: string;
}

const CATEGORY_TAGLINES: Record<CategoryId, string> = {
  'chinese-specialties':
    'Wok-tossed Chinese favourites with dynamic 1–6 persons serving selection.',
  'chinese-soups':
    'Steaming Pakistani-Chinese soups with dynamic 1–6 persons serving selection.',
  pasta: 'Rich creamy and spiced red-sauce oven-baked pastas.',
  'classic-flavors': 'Everyday crowd-favourite pizza flavours baked fresh.',
  'favorite-flavors': 'Bold signature creations from Peri Peri to Tex-Mex.',
  'premium-flavors': 'Gourmet pepperoni, supreme, and cheesy beef classics.',
  'super-loaded-pizzas': 'Extra-loaded crusts stacked high with double toppings.',
  'half-n-half': 'Pick any two flavours on one fresh hand-stretched pizza.',
  'loaded-feast': 'Complete sharing feast with pizza, roll, lava cakes, and drink.',
  'daily-deals': 'Everyday value combos for solo cravings or big tables.',
  'duo-deals': 'Smart single-serve combos with a chilled 345ml drink.',
  'epic-singles': 'Medium or large pizza paired with ice-cold drinks.',
  'epic-doubles': 'Two fresh pizzas with a complimentary 1.5L drink.',
  'gathering-deals': 'Group bundles built for friends and family nights.',
  'premium-deals': 'Stuffed crust, cheese burst, and double melt specials.',
  'we-box': 'All-in-one sharing box with half & half pizza, fries, kickers, and dips.',
  'classic-loaded-pizza-rolls': 'Warm baked pizza rolls stuffed with classic fillings and dip.',
  'favorite-loaded-pizza-rolls': 'Loaded gourmet pizza rolls packed with cheese and bold sauces.',
  fries: 'Crispy oven-baked crinkle fries and herb-seasoned potato wedges.',
  breads: 'Warm parmesan bites, garlic breadsticks, and cheesy garlic bread.',
  'chicken-corner': 'Crispy wings, spicy kickers, tender strips, and chicken & chips.',
  'mybox-pizza': 'Build your own personal pizza combo box.',
  'mybox-meltz': 'Build your own crispy Meltz combo box with sides and dip.',
  'mybox-pizza-rolls': 'Build your own loaded pizza roll combo box.',
  'meltz-favorite': 'Crispy thin-crust folded pockets stuffed with favourite fillings.',
  'meltz-premium': 'Premium pepperoni, four cheese, and gourmet folded Meltz.',
  desserts: 'Warm molten lava cakes, cinnamon bites, and chocolate treats.',
  dips: 'Signature dipping cups and condiment sachets.',
  drinks: 'Chilled sodas, mint lemonade, energy drinks, and pure water.',
};

interface RawJsonItem {
  id: string;
  name: string;
  description: string;
  price: number;
  badges?: ItemBadge[];
  image: string;
  variants?: ProductVariant[];
}

interface RawJsonCategory {
  id: CategoryId;
  name: string;
  items: RawJsonItem[];
}

const rawCategories = menuJson.categories as RawJsonCategory[];

const CHINESE_SPECIALTY_DEFS: {
  id: string;
  name: string;
  description: string;
  baseTwoPersonPrice: number;
  image: string;
  badges?: ItemBadge[];
  spicyLevel?: SpiceLevel;
}[] = [
  {
    id: 'chicken-chow-mein',
    name: 'Chicken Chow Mein',
    description:
      'Delicious stir-fried noodles with tender chicken, crisp vegetables, and signature Chinese wok sauces.',
    baseTwoPersonPrice: 1299,
    image: chineseChowMeinImg,
    badges: ['best_seller'],
    spicyLevel: 1,
  },
  {
    id: 'chicken-manchurian-rice',
    name: 'Chicken Manchurian with Egg Fried Rice',
    description:
      'Juicy chicken tossed in tangy garlic-tomato Manchurian gravy served alongside fragrant egg fried rice.',
    baseTwoPersonPrice: 1499,
    image: chineseManchurianImg,
    badges: ['best_seller'],
    spicyLevel: 1,
  },
  {
    id: 'kung-pao-chicken',
    name: 'Kung Pao Chicken with Egg Fried Rice',
    description:
      'High-flame wok chicken with roasted peanuts, bell peppers, dried chillies, and egg fried rice.',
    baseTwoPersonPrice: 1560,
    image: chineseKungPaoImg,
    badges: ['hot'],
    spicyLevel: 2,
  },
  {
    id: 'chicken-chilli-dry',
    name: 'Chicken Chilli Dry with Egg Fried Rice',
    description:
      'Crispy julienne chicken seared with green chillies, ginger, garlic, and savoury soy glaze over fried rice.',
    baseTwoPersonPrice: 1560,
    image: chineseChilliDryImg,
    badges: ['hot'],
    spicyLevel: 2,
  },
  {
    id: 'chicken-black-pepper',
    name: 'Chicken Black Pepper with Egg Fried Rice',
    description:
      'Velvety wok-tossed chicken coated in freshly cracked black pepper sauce with crunchy veggies and fried rice.',
    baseTwoPersonPrice: 1560,
    image: chineseBlackPepperImg,
    spicyLevel: 1,
  },
  {
    id: 'chicken-cashew-nuts',
    name: 'Chicken Cashew Nuts with Egg Fried Rice',
    description:
      'Tender chicken stir-fried with golden roasted cashews, crisp vegetables, and light oyster-soy glaze.',
    baseTwoPersonPrice: 1780,
    image: chineseCashewNutsImg,
    badges: ['new'],
    spicyLevel: 0,
  },
  {
    id: 'szechuan-chicken',
    name: 'Szechuan Chicken with Egg Fried Rice',
    description:
      'Fiery Szechuan-style chicken wok-seared with aromatic chillies, capsicum, and steamed egg fried rice.',
    baseTwoPersonPrice: 1599,
    image: chineseChilliDryImg,
    badges: ['hot'],
    spicyLevel: 3,
  },
  {
    id: 'sweet-sour-chicken',
    name: 'Sweet & Sour Chicken with Egg Fried Rice',
    description:
      'Golden crispy chicken glazed in bright sweet-and-sour pineapple sauce paired with fluffy egg fried rice.',
    baseTwoPersonPrice: 1499,
    image: chineseManchurianImg,
    spicyLevel: 0,
  },
  {
    id: 'chicken-shashlik',
    name: 'Chicken Shashlik with Egg Fried Rice',
    description:
      'Char-seared chicken cubes with tomatoes, onions, and bell peppers in rich tangy shashlik gravy.',
    baseTwoPersonPrice: 1550,
    image: chineseKungPaoImg,
    spicyLevel: 1,
  },
  {
    id: 'cheela-special-fried-rice',
    name: 'Cheela Special Fried Rice & Stir-Fry',
    description:
      'Wok-fired golden egg fried rice loaded with seasoned chicken, spring onions, and house stir-fry drizzle.',
    baseTwoPersonPrice: 1399,
    image: chineseBlackPepperImg,
    badges: ['best_seller'],
    spicyLevel: 1,
  },
];

const CHINESE_SOUP_DEFS: {
  id: string;
  name: string;
  description: string;
  baseTwoPersonPrice: number;
  image: string;
  imageSurface: ImageSurface;
  badges?: ItemBadge[];
  spicyLevel?: SpiceLevel;
}[] = [
  {
    id: 'hot-and-sour-soup',
    name: 'Hot & Sour Soup',
    description:
      'A delicious Pakistani-Chinese classic prepared with shredded chicken, fresh vegetables, egg ribbons, black pepper, vinegar and signature Chinese seasonings. A perfect balance of spicy, tangy and savoury flavours.',
    baseTwoPersonPrice: 499,
    image: soupHotSourImg,
    imageSurface: 'light',
    badges: ['hot', 'best_seller'],
    spicyLevel: 2,
  },
  {
    id: 'chicken-corn-soup',
    name: 'Chicken Corn Soup',
    description:
      'A comforting and creamy Pakistani-Chinese chicken corn soup prepared with tender shredded chicken, sweet corn, egg ribbons, black pepper and delicious Chinese seasoning. Smooth, warm and flavourful.',
    baseTwoPersonPrice: 499,
    image: soupChickenCornImg,
    imageSurface: 'dark',
    badges: ['best_seller'],
    spicyLevel: 0,
  },
];

export const CHINESE_SOUPS_ITEMS: MenuItem[] = CHINESE_SOUP_DEFS.map((d) => {
  const personsPricing: PersonsPricingConfig = {
    enabled: true,
    baseTwoPersonPrice: d.baseTwoPersonPrice,
    minPersons: 1,
    maxPersons: 6,
    defaultPersons: 1,
  };
  const onePersonPrice = calculatePersonsPrice(personsPricing, 1);
  return {
    id: d.id,
    name: d.name,
    category: 'chinese-soups',
    description: d.description,
    image: d.image,
    imagePosition: 'center',
    imageSurface: d.imageSurface,
    artKey: `chinese-soups-${d.id}`,
    variants: [
      {
        id: 'persons-1',
        label: '1 Person',
        shortLabel: '1 Person',
        price: onePersonPrice,
      },
    ],
    defaultVariantId: 'persons-1',
    available: true,
    badges: d.badges || [],
    dietaryTags: d.badges?.includes('best_seller') ? ['Bestseller'] : [],
    popular: Boolean(d.badges?.includes('best_seller')),
    featured: true,
    badge: d.badges?.includes('best_seller')
      ? 'Best Seller'
      : d.badges?.includes('hot')
      ? 'Hot'
      : undefined,
    spicyLevel: d.spicyLevel ?? 0,
    prepTime: '12–15 min',
    serves: '1–6 Persons',
    personsPricing,
  };
});

export const CHINESE_SPECIALTIES_ITEMS: MenuItem[] = CHINESE_SPECIALTY_DEFS.map((d) => {
  const personsPricing: PersonsPricingConfig = {
    enabled: true,
    baseTwoPersonPrice: d.baseTwoPersonPrice,
    minPersons: 1,
    maxPersons: 6,
    defaultPersons: 1,
  };
  const onePersonPrice = calculatePersonsPrice(personsPricing, 1);
  return {
    id: d.id,
    name: d.name,
    category: 'chinese-specialties',
    description: d.description,
    image: d.image,
    imagePosition: 'center',
    imageSurface: 'dark',
    artKey: `chinese-specialties-${d.id}`,
    variants: [
      {
        id: 'persons-1',
        label: '1 Person',
        shortLabel: '1 Person',
        price: onePersonPrice,
      },
    ],
    defaultVariantId: 'persons-1',
    available: true,
    badges: d.badges || [],
    dietaryTags: d.badges?.includes('best_seller') ? ['Bestseller'] : [],
    popular: Boolean(d.badges?.includes('best_seller')),
    featured: true,
    badge: d.badges?.includes('best_seller')
      ? 'Best Seller'
      : d.badges?.includes('hot')
      ? 'Hot'
      : d.badges?.includes('new')
      ? 'New'
      : undefined,
    spicyLevel: d.spicyLevel ?? 1,
    prepTime: '18–22 min',
    serves: '1–6 Persons',
    personsPricing,
  };
});

export const CATEGORIES: CategoryMeta[] = [
  {
    id: 'chinese-specialties',
    label: 'Chinese Specialties',
    heading: 'Chinese Specialties',
    tagline: CATEGORY_TAGLINES['chinese-specialties'],
  },
  {
    id: 'chinese-soups',
    label: 'Chinese Soups',
    heading: 'Chinese Specialties — Soups',
    tagline: CATEGORY_TAGLINES['chinese-soups'],
  },
  ...rawCategories.map((cat) => ({
    id: cat.id,
    label: cat.name,
    heading: cat.name,
    tagline: CATEGORY_TAGLINES[cat.id] || `Freshly prepared ${cat.name} at Cheela Fusion.`,
  })),
];

export const CATEGORY_COVER_PHOTOS: Record<CategoryId, string> = {
  ...rawCategories.reduce(
    (acc, cat) => {
      const firstImgKey = cat.items[0]?.image;
      acc[cat.id] = PHOTO_ASSETS[firstImgKey] || heroPizzaImg;
      return acc;
    },
    {} as Record<CategoryId, string>
  ),
  'chinese-specialties': chineseChowMeinImg,
  'chinese-soups': soupChickenCornImg,
};

export const MENU_ITEMS: MenuItem[] = [
  ...CHINESE_SPECIALTIES_ITEMS,
  ...CHINESE_SOUPS_ITEMS,
  ...rawCategories.flatMap((cat) =>
  cat.items.map((item) => {
    const badges: ItemBadge[] = item.badges || [];
    const isHot = badges.includes('hot');
    const isBest = badges.includes('best_seller');
    const isNew = badges.includes('new');
    const isVeg = badges.includes('vegetarian');

    const dietaryTags: DietaryTag[] = [];
    if (isVeg) dietaryTags.push('Veg');
    if (isBest) dietaryTags.push('Bestseller');
    if (isNew) dietaryTags.push('New');

    const badgeText = isBest
      ? 'Best Seller'
      : isNew
      ? 'New'
      : isHot
      ? 'Hot'
      : isVeg
      ? 'Vegetarian'
      : undefined;

    const variants: ProductVariant[] =
      item.variants && item.variants.length > 0
        ? item.variants
        : [{ id: 'std', label: 'Standard', shortLabel: 'Standard', price: item.price }];

    const isPizzaCat = [
      'classic-flavors',
      'favorite-flavors',
      'premium-flavors',
      'super-loaded-pizzas',
      'half-n-half',
    ].includes(cat.id);

    const defaultAddons: AddonOption[] | undefined = isPizzaCat
      ? [
          { id: 'crust-hand-tossed', label: 'Hand Tossed Crust', price: 0 },
          { id: 'crust-pan', label: 'Pan Crust', price: 0 },
          { id: 'crust-thin', label: 'Crispy Thin Crust', price: 0 },
          { id: 'crust-stuffed', label: 'Mozzarella Stuffed Crust', price: 250 },
          { id: 'extra-cheese', label: 'Extra Mozzarella Cheese', price: 180 },
          { id: 'dip-garlic', label: 'Garlic Mayo Dip', price: 85 },
        ]
      : undefined;

    return {
      id: item.id,
      name: item.name,
      category: cat.id,
      description: item.description,
      image: PHOTO_ASSETS[item.image] || heroPizzaImg,
      imagePosition: 'center' as ImageCropPosition,
      imageSurface: 'dark' as ImageSurface,
      artKey: `${cat.id}-${item.id}`,
      variants,
      defaultVariantId: variants[0].id,
      available: true,
      badges,
      dietaryTags,
      popular: isBest,
      featured: isBest || isNew,
      badge: badgeText,
      spicyLevel: isHot ? (2 as SpiceLevel) : (0 as SpiceLevel),
      vegetarian: isVeg,
      addons: defaultAddons,
      prepTime:
        cat.id === 'drinks' || cat.id === 'dips'
          ? '5 min'
          : cat.id === 'desserts' || cat.id === 'fries' || cat.id === 'breads'
          ? '10–15 min'
          : '18–25 min',
    };
  })
),
];

export const VALUE_DEALS: DealItem[] = [
  {
    id: 'loaded-feast-combo',
    dealNumber: 1,
    title: 'Loaded Feast',
    subtitle: 'Complete Sharing Box',
    description: 'Medium pizza + loaded roll + 2 lava cakes + 1.5L drink.',
    itemsIncluded: [
      '1 Medium Pizza',
      '1 Loaded Pizza Roll',
      '2 Molten Lava Cakes',
      '1.5L Cold Drink',
    ],
    price: 2250,
    originalWorth: 0,
    badgeColor: 'red',
    image: dealLoadedFeastImg,
    imagePosition: 'center',
    imageSurface: 'dark',
    artKey: 'deal-loaded-feast',
    featured: true,
    pizzaSlots: 1,
    drinkSlot: true,
  },
  {
    id: 'we-box-feast',
    dealNumber: 2,
    title: 'WE-BOX',
    subtitle: 'New Sharing Combo',
    description: 'Half & half medium pizza + oven-baked fries + 6 kickers + 2 dips.',
    itemsIncluded: [
      'Half & Half Medium Pizza',
      'Crinkle Oven Baked Fries',
      '6 Pcs Chicken Kickers',
      '2 Signature Dips',
    ],
    price: 2000,
    originalWorth: 0,
    badgeColor: 'amber',
    image: dealWeBoxImg,
    imagePosition: 'center',
    imageSurface: 'dark',
    artKey: 'deal-we-box',
    featured: true,
  },
  {
    id: 'gathering-for-four',
    dealNumber: 3,
    title: 'Gathering For Four',
    subtitle: '4 Persons Feast',
    description: '2 medium pizzas + 2 sides + 1.5L drink.',
    itemsIncluded: [
      '2 Medium Pizzas',
      '2 Savoury Sides',
      '1.5L Cold Drink',
    ],
    price: 3200,
    originalWorth: 0,
    badgeColor: 'red',
    image: dealGatheringFourImg,
    imagePosition: 'center',
    imageSurface: 'dark',
    artKey: 'deal-gathering-four',
    featured: true,
    pizzaSlots: 2,
    drinkSlot: true,
  },
];

export const DEAL_PIZZA_FLAVORS = [
  'Chicken Tikka',
  'Chicken Fajita',
  'Tex-Mex',
  'Pepperoni Passion',
  'Creamy Peri Peri',
  'American BBQ Chicken',
];

export const DEAL_DRINK_OPTIONS = [
  'Pepsi',
  '7UP',
  'Mirinda',
  'Mountain Dew',
  'Pepsi Zero',
];

export const PIZZA_FLAVOR_OPTIONS = DEAL_PIZZA_FLAVORS;
export const DRINK_OPTIONS = DEAL_DRINK_OPTIONS;

export const INITIAL_CART: CartItem[] = [];
