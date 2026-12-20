export type MenuCategory = 'burgers' | 'sides' | 'drinks';

export interface MenuItem {
  id: string;
  name: string;
  tag: string;
  category: MenuCategory;
  price: number;
  description: string;
  detail: string;
}

export interface CartEntry {
  item: MenuItem;
  qty: number;
}

export const MENU_ITEMS: MenuItem[] = [
  // Burgers (matching the 6-burger line-up plate)
  {
    id: 'classic',
    name: 'Classic Cheeseburger',
    tag: 'CLASSIC',
    category: 'burgers',
    price: 12.5,
    description:
      'Double smash beef patties, melted American cheese, crisp lettuce, shaved onion, crinkle pickles, and house sauce on toasted brioche.',
    detail: 'Double smash · Signature',
  },
  {
    id: 'bacon',
    name: 'Smoked Bacon Smash',
    tag: 'BACON',
    category: 'burgers',
    price: 14.5,
    description:
      'Thick-cut applewood smoked bacon layered over twin seared patties, aged cheddar, charred onion jam, and cracked black pepper mayo.',
    detail: 'Double smash · Smoky',
  },
  {
    id: 'truffle',
    name: 'Mushroom Truffle',
    tag: 'TRUFFLE',
    category: 'burgers',
    price: 15.5,
    description:
      'Our hero stack finished with roasted cremini mushrooms, silky Swiss cheese, rich poured cheese sauce, and black truffle aioli.',
    detail: 'Double smash · House hero',
  },
  {
    id: 'chicken',
    name: 'Crispy Chicken',
    tag: 'CHICKEN',
    category: 'burgers',
    price: 13.5,
    description:
      'Buttermilk-brined chicken thigh fried golden, stacked with house slaw, sweet dill pickles, and warm honey mustard glaze.',
    detail: 'Crisp thigh · Mild heat',
  },
  {
    id: 'fire',
    name: 'Jalapeño Fire',
    tag: 'FIRE',
    category: 'burgers',
    price: 14.0,
    description:
      'Twin crusted beef patties, pepper jack, pickled and blistered jalapeños, crispy shallots, and roasted chili ember sauce.',
    detail: 'Double smash · Spicy',
  },
  {
    id: 'garden',
    name: 'Garden Stack',
    tag: 'GARDEN',
    category: 'burgers',
    price: 12.0,
    description:
      'Char-grilled black bean and mushroom patty, sharp cheddar, butter lettuce, tomato, pickled red onion, and herb sauce.',
    detail: 'Vegetarian · Crisp',
  },

  // Sides
  {
    id: 'cheese-fries',
    name: 'Loaded Cheese Fries',
    tag: 'FRIES',
    category: 'sides',
    price: 6.5,
    description:
      'Skin-on hand-cut fries finished with sea salt and a warm pour of house orange cheese sauce.',
    detail: 'Shareable · Warm pour',
  },
  {
    id: 'onion-rings',
    name: 'Crispy Onion Rings',
    tag: 'RINGS',
    category: 'sides',
    price: 6.0,
    description:
      'Thick yellow onion rings in an airy batter, served crisp with smoky house dip.',
    detail: 'Golden fried',
  },
  {
    id: 'pickles',
    name: 'Crinkle Pickles',
    tag: 'PICKLES',
    category: 'sides',
    price: 4.5,
    description:
      'House-brined dill crinkle chips tossed lightly with garlic, mustard seed, and cracked pepper.',
    detail: 'House brined',
  },
  {
    id: 'slaw',
    name: 'Charred Cabbage Slaw',
    tag: 'SLAW',
    category: 'sides',
    price: 5.0,
    description:
      'Shaved crisp cabbage and red onion dressed in cider vinegar and coarse mustard.',
    detail: 'Chilled · Crisp',
  },
  {
    id: 'tots',
    name: 'Ember Spice Tots',
    tag: 'TOTS',
    category: 'sides',
    price: 5.5,
    description:
      'Crunchy potato tots dusted with smoked paprika, onion salt, and toasted garlic.',
    detail: 'Crisp · Savory',
  },

  // Drinks
  {
    id: 'caramel-shake',
    name: 'Salted Caramel Shake',
    tag: 'SHAKE',
    category: 'drinks',
    price: 7.0,
    description:
      'Thick hand-spun vanilla custard blended with burnt-sugar caramel and flaky sea salt.',
    detail: 'Hand-spun · 16 oz',
  },
  {
    id: 'vanilla-shake',
    name: 'Smoked Vanilla Shake',
    tag: 'SHAKE',
    category: 'drinks',
    price: 6.5,
    description:
      'Rich toasted vanilla bean custard spun smooth with whole milk.',
    detail: 'Hand-spun · 16 oz',
  },
  {
    id: 'lemonade',
    name: 'House Lemonade',
    tag: 'CITRUS',
    category: 'drinks',
    price: 4.0,
    description:
      'Fresh-pressed lemon juice over crushed ice with a hint of cane sugar and zest.',
    detail: 'Fresh pressed · Cold',
  },
  {
    id: 'cola',
    name: 'Glass-Bottle Cola',
    tag: 'SODA',
    category: 'drinks',
    price: 3.5,
    description:
      'Classic cane-sugar cola served ice cold straight from the bottle.',
    detail: 'Chilled · 12 oz',
  },
  {
    id: 'sparkling',
    name: 'Sparkling Water',
    tag: 'WATER',
    category: 'drinks',
    price: 3.0,
    description:
      'Crisp mineral sparkling water with a twist of fresh lime.',
    detail: 'Chilled · Zero sugar',
  },
];

export const KITCHEN_TOPICS = [
  {
    id: 'hours',
    label: 'Hours & Location',
    answer:
      'Open daily from 11:00 to 23:00. Pickup counter at 48 Mercer Lane — fresh patties smashed to order in about 8 minutes.',
  },
  {
    id: 'allergens',
    label: 'Allergens',
    answer:
      'All brioche buns contain wheat, dairy, and egg. Cheese sauce contains dairy. Gluten-free lettuce wraps are available on request in the order note.',
  },
  {
    id: 'orders',
    label: 'Order Help',
    answer:
      'Orders are seared fresh when confirmed. Need to adjust an item or timing? Leave your note below and the kitchen team will handle it.',
  },
] as const;

export function formatPrice(amount: number): string {
  return `$${amount.toFixed(2)}`;
}
