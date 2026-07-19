import { CATEGORIES } from "../constants/categories.js";
import { mulberry32, hashString, pick, pickMany, round2 } from "../utils/random.js";

// Fictional brand names (deliberately not real trademarks) grouped loosely
// by the kind of category they suit.
const CATEGORY_CONFIG = {
  electronics: {
    brands: ["Nova", "Kestrel", "Orbis", "Vantage", "Pulseworks"],
    nouns: {
      Speakers: ["Bluetooth Speaker", "Soundbar", "Party Speaker"],
      "Smart Home": ["Smart Plug Kit", "Video Doorbell", "Smart Bulb 4-Pack"],
      Accessories: ["USB-C Hub", "20000mAh Power Bank", "Cable Organizer Kit"],
    },
    adjectives: ["Compact", "Portable", "Wireless", "Ultra", "Smart"],
    colors: ["Black", "White", "Graphite", "Silver"],
    priceRange: [19, 249],
  },
  phones: {
    brands: ["Solace", "Vantage", "Meridian", "Halcyon"],
    nouns: {
      Smartphones: ["5G Smartphone", "Smartphone (128GB)", "Smartphone (256GB)"],
      Cases: ["Silicone Case", "Rugged Case", "Clear Case"],
      Chargers: ["Fast Wall Charger", "MagSafe-Style Charger", "Car Charger"],
    },
    adjectives: ["Pro", "Lite", "Max", "Plus", "Edge"],
    colors: ["Midnight", "Starlight", "Ocean Blue", "Rose Gold"],
    priceRange: [15, 999],
  },
  laptops: {
    brands: ["Kestrel", "Orbis", "Nimbus", "Forgeline"],
    nouns: {
      Ultrabooks: ["14\" Ultrabook", "13\" Ultrabook", "15\" Business Laptop"],
      "Gaming Laptops": ["15.6\" Gaming Laptop", "17\" Gaming Laptop"],
      Accessories: ["Laptop Sleeve", "USB-C Docking Station", "Cooling Pad"],
    },
    adjectives: ["Pro", "Slim", "Performance", "Studio", "Air"],
    colors: ["Space Gray", "Silver", "Black"],
    priceRange: [29, 1899],
  },
  headphones: {
    brands: ["Pulseworks", "Aural", "Kestrel", "Driftwave"],
    nouns: {
      "Over-Ear": ["Noise-Cancelling Headphones", "Studio Headphones"],
      Earbuds: ["Wireless Earbuds", "Sport Earbuds"],
      "Gaming Headsets": ["Gaming Headset", "7.1 Surround Headset"],
    },
    adjectives: ["Wireless", "Pro", "Bass+", "Lightweight", "HD"],
    colors: ["Black", "White", "Navy", "Coral"],
    priceRange: [24, 349],
  },
  cameras: {
    brands: ["Lucida", "Orbis", "Framecraft"],
    nouns: {
      Mirrorless: ["Mirrorless Camera Body", "Mirrorless Camera + Kit Lens"],
      "Action Cams": ["4K Action Camera", "Waterproof Action Camera"],
      Lenses: ["50mm Prime Lens", "18-55mm Zoom Lens"],
    },
    adjectives: ["Pro", "Compact", "4K", "Traveler"],
    colors: ["Black", "Silver"],
    priceRange: [59, 1499],
  },
  watches: {
    brands: ["Meridian", "Halcyon", "Fennwick"],
    nouns: {
      Smartwatches: ["Smartwatch", "Fitness Smartwatch"],
      Analog: ["Automatic Watch", "Leather Strap Watch"],
      Digital: ["Digital Sports Watch", "Rugged Digital Watch"],
    },
    adjectives: ["Classic", "Sport", "Elite", "Heritage"],
    colors: ["Black", "Silver", "Rose Gold", "Tan"],
    priceRange: [29, 599],
  },
  gaming: {
    brands: ["Riftline", "Forgeline", "Pulseworks"],
    nouns: {
      Consoles: ["Handheld Console", "Retro Mini Console"],
      Accessories: ["Wireless Controller", "Controller Charging Dock"],
      "PC Gaming": ["Mechanical Keyboard", "Gaming Mouse", "Gaming Chair"],
    },
    adjectives: ["Pro", "RGB", "Elite", "Turbo"],
    colors: ["Black", "White", "Black/Red"],
    priceRange: [19, 449],
  },
  men: {
    brands: ["Northfield", "Ambercrest", "Driftwood Co."],
    nouns: {
      Shirts: ["Oxford Shirt", "Linen Shirt", "Flannel Shirt"],
      Jackets: ["Bomber Jacket", "Denim Jacket", "Windbreaker"],
      Jeans: ["Slim Fit Jeans", "Straight Fit Jeans"],
    },
    adjectives: ["Classic", "Modern", "Relaxed", "Tailored"],
    colors: ["Navy", "Charcoal", "Olive", "Stone"],
    sizes: ["S", "M", "L", "XL", "XXL"],
    priceRange: [19, 129],
  },
  women: {
    brands: ["Ambercrest", "Willowmere", "Northfield"],
    nouns: {
      Dresses: ["Wrap Dress", "Midi Dress", "Slip Dress"],
      Tops: ["Silk Blouse", "Ribbed Tank", "Puff-Sleeve Top"],
      Jackets: ["Cropped Blazer", "Denim Jacket", "Trench Coat"],
    },
    adjectives: ["Classic", "Modern", "Flowy", "Tailored"],
    colors: ["Blush", "Ivory", "Black", "Sage"],
    sizes: ["XS", "S", "M", "L", "XL"],
    priceRange: [22, 159],
  },
  shoes: {
    brands: ["Trailmark", "Fennwick", "Northfield"],
    nouns: {
      Sneakers: ["Running Sneakers", "Everyday Sneakers", "Canvas Sneakers"],
      Boots: ["Chelsea Boots", "Hiking Boots"],
      Sandals: ["Slide Sandals", "Strap Sandals"],
    },
    adjectives: ["Lightweight", "Classic", "Trail", "Everyday"],
    colors: ["Black", "White", "Tan", "Grey"],
    sizes: ["6", "7", "8", "9", "10", "11", "12"],
    priceRange: [24, 179],
  },
  accessories: {
    brands: ["Willowmere", "Driftwood Co.", "Ambercrest"],
    nouns: {
      Bags: ["Leather Tote", "Canvas Backpack", "Crossbody Bag"],
      Belts: ["Leather Belt", "Woven Belt"],
      Sunglasses: ["Polarized Sunglasses", "Round Sunglasses"],
    },
    adjectives: ["Classic", "Minimal", "Everyday", "Signature"],
    colors: ["Black", "Tan", "Brown", "Cream"],
    priceRange: [14, 189],
  },
  furniture: {
    brands: ["Formwell", "Oakstead", "Nimbus Home"],
    nouns: {
      Sofas: ["3-Seater Sofa", "Sectional Sofa", "Loveseat"],
      Chairs: ["Accent Chair", "Ergonomic Office Chair"],
      Tables: ["Coffee Table", "Dining Table", "Side Table"],
    },
    adjectives: ["Modern", "Scandinavian", "Compact", "Classic"],
    colors: ["Oak", "Walnut", "Charcoal", "Cream"],
    priceRange: [59, 1299],
  },
  "home-decor": {
    brands: ["Nimbus Home", "Formwell", "Oakstead"],
    nouns: {
      Lighting: ["Table Lamp", "Pendant Light", "Floor Lamp"],
      "Wall Art": ["Framed Print Set", "Canvas Wall Art"],
      Rugs: ["Wool Area Rug", "Jute Runner Rug"],
    },
    adjectives: ["Minimal", "Boho", "Modern", "Cozy"],
    colors: ["Natural", "Charcoal", "Terracotta", "Cream"],
    priceRange: [19, 349],
  },
  kitchen: {
    brands: ["Heartware", "Formwell", "Panderie"],
    nouns: {
      Cookware: ["Non-Stick Pan Set", "Cast Iron Skillet", "Stockpot"],
      Appliances: ["Stand Mixer", "Drip Coffee Maker", "Air Fryer"],
      Utensils: ["Utensil Set", "Chef's Knife"],
    },
    adjectives: ["Classic", "Pro", "Compact", "Everyday"],
    colors: ["Stainless Steel", "Black", "Cream"],
    priceRange: [12, 249],
  },
  beauty: {
    brands: ["Panderie", "Willowmere", "Fennwick Botanics"],
    nouns: {
      Skincare: ["Vitamin C Serum", "Hydrating Moisturizer", "Gentle Cleanser"],
      Makeup: ["Matte Lipstick", "Everyday Foundation"],
      Haircare: ["Repair Shampoo", "Leave-In Conditioner"],
    },
    adjectives: ["Gentle", "Hydrating", "Everyday", "Nourishing"],
    colors: [],
    priceRange: [9, 59],
  },
  books: {
    brands: ["Cordial Press", "Lantern House", "Fable & Ink"],
    nouns: {
      Fiction: ["Literary Fiction Novel", "Mystery Novel", "Fantasy Novel"],
      "Non-fiction": ["Popular Science Book", "Memoir"],
      Comics: ["Graphic Novel", "Comic Anthology"],
    },
    adjectives: ["Bestselling", "Award-Winning", "New Release"],
    colors: [],
    priceRange: [8, 34],
  },
  fitness: {
    brands: ["Heartware", "Trailmark", "Pulseworks"],
    nouns: {
      Equipment: ["Adjustable Dumbbell Set", "Yoga Mat", "Resistance Bands Set"],
      Apparel: ["Performance Leggings", "Training Tee"],
      Supplements: ["Whey Protein", "Electrolyte Mix"],
    },
    adjectives: ["Pro", "Lightweight", "Everyday", "Performance"],
    colors: ["Black", "Grey", "Navy"],
    priceRange: [11, 199],
  },
  sports: {
    brands: ["Trailmark", "Fennwick", "Heartware"],
    nouns: {
      Outdoor: ["Camping Tent", "Insulated Water Bottle", "Trekking Poles"],
      "Team Sports": ["Match Soccer Ball", "Basketball"],
      Cycling: ["Road Bike Helmet", "Bike Repair Kit"],
    },
    adjectives: ["Durable", "Lightweight", "All-Weather"],
    colors: ["Black", "Blue", "Green"],
    priceRange: [12, 259],
  },
  groceries: {
    brands: ["Panderie", "Heartware Kitchen", "Fennwick Botanics"],
    nouns: {
      Snacks: ["Mixed Nut Snack Pack", "Granola Bars (12-pack)"],
      Beverages: ["Cold Brew Concentrate", "Herbal Tea Sampler"],
      Pantry: ["Organic Olive Oil", "Whole Grain Pasta (6-pack)"],
    },
    adjectives: ["Organic", "Everyday", "Small-Batch"],
    colors: [],
    priceRange: [4, 29],
  },
  baby: {
    brands: ["Little Willow", "Nimbus Baby", "Panderie Kids"],
    nouns: {
      Toys: ["Wooden Stacking Toy", "Soft Rattle Set"],
      Clothing: ["Organic Cotton Onesie 3-Pack", "Knit Baby Set"],
      Feeding: ["Silicone Bib Set", "Baby Bottle Set"],
    },
    adjectives: ["Gentle", "Organic", "Everyday"],
    colors: ["Cream", "Sage", "Blush"],
    priceRange: [9, 69],
  },
  pet: {
    brands: ["Fennwick Pet", "Trailmark Pet", "Heartware Pet"],
    nouns: {
      Dog: ["Orthopedic Dog Bed", "No-Pull Dog Harness"],
      Cat: ["Cat Scratching Tower", "Self-Cleaning Litter Box"],
      Accessories: ["Pet Travel Carrier", "Stainless Feeding Bowl Set"],
    },
    adjectives: ["Durable", "Comfy", "Everyday"],
    colors: ["Grey", "Tan", "Black"],
    priceRange: [9, 129],
  },
  stationery: {
    brands: ["Lantern House", "Cordial Press", "Fable & Ink"],
    nouns: {
      Notebooks: ["Dot Grid Notebook", "Hardcover Journal"],
      Pens: ["Gel Pen Set", "Fountain Pen"],
      Organizers: ["Desk Organizer Tray", "Weekly Planner"],
    },
    adjectives: ["Minimal", "Everyday", "Classic"],
    colors: ["Black", "Sage", "Terracotta", "Cream"],
    priceRange: [6, 44],
  },
};

const DESCRIPTION_TEMPLATES = [
  "Designed for everyday use, this {noun} pairs {adjLower} styling with materials built to last.",
  "A best-seller in its category, this {noun} from {brand} balances comfort, durability, and clean design.",
  "Thoughtfully made and rigorously tested, this {adjLower} {noun} is one of our most-loved picks.",
  "The {brand} {noun} brings {adjLower} performance to your daily routine, without the fuss.",
  "Built for real life: this {noun} is easy to use, easy to love, and backed by our return policy.",
];

function slugify(str) {
  return str
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

function generateProducts() {
  const products = [];
  let counter = 1;

  CATEGORIES.forEach((category) => {
    const config = CATEGORY_CONFIG[category.id];
    if (!config) return;

    category.subcategories.forEach((subcategory) => {
      const nounList = config.nouns[subcategory] || [];
      nounList.forEach((noun) => {
        const seed = hashString(`${category.id}-${subcategory}-${noun}`);
        const rng = mulberry32(seed);

        const brand = pick(rng, config.brands);
        const adjective = pick(rng, config.adjectives);
        const title = `${brand} ${adjective} ${noun}`;
        const id = `${slugify(category.id)}-${counter}`;

        const [minPrice, maxPrice] = config.priceRange;
        const price = round2(minPrice + rng() * (maxPrice - minPrice));
        const hasDiscount = rng() < 0.4;
        const discountPct = hasDiscount ? Math.floor(10 + rng() * 35) : 0;
        const discountPrice = hasDiscount ? round2(price * (1 - discountPct / 100)) : null;

        const rating = round2(3.3 + rng() * 1.6 > 5 ? 5 : 3.3 + rng() * 1.6);
        const reviewCount = Math.floor(8 + rng() * 1200);
        const stock = rng() < 0.08 ? 0 : Math.floor(3 + rng() * 180);

        const template = pick(rng, DESCRIPTION_TEMPLATES);
        const description = template
          .replace("{noun}", noun.toLowerCase())
          .replace("{brand}", brand)
          .replace("{adjLower}", adjective.toLowerCase());

        const colors = config.colors && config.colors.length
          ? pickMany(rng, config.colors, Math.min(3, config.colors.length))
          : [];
        const sizes = config.sizes ? config.sizes : [];

        const imageSeed = `${id}`;
        const images = [1, 2, 3].map(
          (n) => `https://picsum.photos/seed/${imageSeed}-${n}/640/640`
        );

        const tags = [
          category.id,
          slugify(subcategory),
          slugify(brand),
          slugify(adjective),
        ];

        products.push({
          id,
          title,
          brand,
          description,
          price,
          discountPrice,
          rating: Math.min(5, rating),
          reviewCount,
          category: category.id,
          categoryName: category.name,
          subcategory,
          stock,
          images,
          colors,
          sizes,
          tags,
          featured: rng() < 0.12,
          newArrival: rng() < 0.15,
          bestSeller: rng() < 0.15,
          shipping: stock > 0 ? "Free shipping — arrives in 3-5 business days" : "Currently unavailable",
          returnPolicy: "Free 30-day returns",
        });

        counter += 1;
      });
    });
  });

  return products;
}

export const PRODUCTS = generateProducts();

export const PRODUCT_MAP = Object.fromEntries(PRODUCTS.map((p) => [p.id, p]));

export const ALL_BRANDS = [...new Set(PRODUCTS.map((p) => p.brand))].sort();
