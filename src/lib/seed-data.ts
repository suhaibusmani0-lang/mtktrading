import { connectDB } from "./mongodb";
import { Product } from "@/models/Product";
import { User } from "@/models/User";
import { hashPassword } from "./auth";

export interface SeedProduct {
  _id?: string;
  name: string;
  slug: string;
  description: string;
  price: number;
  compareAtPrice?: number;
  category: string;
  fabric: string;
  color: string;
  sizes: string[];
  images: string[];
  stock: number;
  featured: boolean;
  bestSeller: boolean;
  rating: number;
  numReviews: number;
}

export const INITIAL_PRODUCTS: SeedProduct[] = [
  {
    name: "Zari-e-Noor Ivory Chiffon 3-Piece",
    slug: "zari-e-noor-ivory-chiffon-3-piece",
    description:
      "Hand-embellished Pakistani luxury formal in warm ivory pure crinkle chiffon. Features intricate antique gold tilla, dabka, and pearl work along the neckline and daman, paired with a scalloped organza dupatta and raw silk trouser.",
    price: 245,
    compareAtPrice: 295,
    category: "Luxury Chiffon",
    fabric: "Pure Crinkle Chiffon & Raw Silk",
    color: "Champagne Ivory",
    sizes: ["XS", "S", "M", "L", "XL", "Unstitched"],
    images: [
      "https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=900&q=80",
      "https://images.unsplash.com/photo-1583391733956-6c78276477e2?auto=format&fit=crop&w=900&q=80",
    ],
    stock: 18,
    featured: true,
    bestSeller: true,
    rating: 4.9,
    numReviews: 24,
  },
  {
    name: "Mehrunisa Crimson Bridal Gharara",
    slug: "mehrunisa-crimson-bridal-gharara",
    description:
      "Regal Pakistani bridal & walima statement ensemble crafted in deep ruby raw silk with heritage zardozi, gota patti, and resham embroidery. Includes flared gharara pants and a four-sided bordered net dupatta.",
    price: 480,
    compareAtPrice: 560,
    category: "Bridal & Formals",
    fabric: "Pure Raw Silk & Embroidered Net",
    color: "Royal Crimson",
    sizes: ["XS", "S", "M", "L", "XL", "Unstitched"],
    images: [
      "https://images.unsplash.com/photo-1595777457583-95e059d581b8?auto=format&fit=crop&w=900&q=80",
      "https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?auto=format&fit=crop&w=900&q=80",
    ],
    stock: 8,
    featured: true,
    bestSeller: true,
    rating: 5.0,
    numReviews: 19,
  },
  {
    name: "Gulbahar Swiss Voile Lawn Suit",
    slug: "gulbahar-swiss-voile-lawn-suit",
    description:
      "Breathable summer elegance from our curated Pakistani Lawn Pret line. Digital floral botanical prints accented with schiffli Chikankari sleeves, lace trim, and a weightless silk chiffon dupatta.",
    price: 118,
    compareAtPrice: 145,
    category: "Lawn Pret",
    fabric: "Swiss Voile Cotton Lawn",
    color: "Sage & Gold",
    sizes: ["XS", "S", "M", "L", "XL"],
    images: [
      "https://images.unsplash.com/photo-1583391733956-6c78276477e2?auto=format&fit=crop&w=900&q=80",
      "https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=900&q=80",
    ],
    stock: 32,
    featured: true,
    bestSeller: false,
    rating: 4.8,
    numReviews: 31,
  },
  {
    name: "Shahi Emerald Micro-Velvet Edit",
    slug: "shahi-emerald-micro-velvet-edit",
    description:
      "Opulent winter formal crafted in plush 9000 micro-velvet in deep emerald green, finished with antique marori and sequin borders. Ideal for evening receptions, Eid dinners, and festive gatherings.",
    price: 290,
    compareAtPrice: 340,
    category: "Velvet Edit",
    fabric: "9000 Micro Velvet & Organza",
    color: "Emerald Green",
    sizes: ["XS", "S", "M", "L", "XL", "Unstitched"],
    images: [
      "https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?auto=format&fit=crop&w=900&q=80",
      "https://images.unsplash.com/photo-1595777457583-95e059d581b8?auto=format&fit=crop&w=900&q=80",
    ],
    stock: 14,
    featured: true,
    bestSeller: true,
    rating: 4.9,
    numReviews: 15,
  },
  {
    name: "Noor-ul-Ain Champagne Organza",
    slug: "noor-ul-ain-champagne-organza",
    description:
      "Ethereal festive pret long pishwas silhouette in champagne gold tissue organza. Delicate hand-tacked sitara motifs and kiran-edged dupatta bring timeless Pakistani couture to modern celebrations.",
    price: 265,
    compareAtPrice: 310,
    category: "Festive Pret",
    fabric: "Tissue Organza & Silk",
    color: "Champagne Gold",
    sizes: ["XS", "S", "M", "L", "XL"],
    images: [
      "https://images.unsplash.com/photo-1566174053879-31528523f8ae?auto=format&fit=crop&w=900&q=80",
      "https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=900&q=80",
    ],
    stock: 12,
    featured: false,
    bestSeller: true,
    rating: 4.9,
    numReviews: 22,
  },
  {
    name: "Sadaf Midnight Black Embroidered 3-Piece",
    slug: "sadaf-midnight-black-embroidered-3-piece",
    description:
      "Unstitched 3-piece Pakistani designer suit in jet black karandi-lawn with antique gold zari embroidery on front, sleeves, and organza patti. Tailorable to your exact measurements.",
    price: 135,
    compareAtPrice: 165,
    category: "Unstitched 3-Piece",
    fabric: "Karandi Lawn & Organza",
    color: "Midnight Black",
    sizes: ["Unstitched", "S", "M", "L"],
    images: [
      "https://images.unsplash.com/photo-1539008835657-9e8e9680c956?auto=format&fit=crop&w=900&q=80",
      "https://images.unsplash.com/photo-1583391733956-6c78276477e2?auto=format&fit=crop&w=900&q=80",
    ],
    stock: 25,
    featured: false,
    bestSeller: false,
    rating: 4.7,
    numReviews: 12,
  },
  {
    name: "Roshni Rosewater Chiffon Anarkali",
    slug: "roshni-rosewater-chiffon-anarkali",
    description:
      "Flowing 16-kali Anarkali frock in blush rosewater chiffon adorned with silver-gold badla work and resham florals. Comes with churidar trouser and heavily bordered dupatta.",
    price: 315,
    compareAtPrice: 365,
    category: "Luxury Chiffon",
    fabric: "Pure Chiffon & Jamawar",
    color: "Blush Rose",
    sizes: ["XS", "S", "M", "L", "XL"],
    images: [
      "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=900&q=80",
      "https://images.unsplash.com/photo-1595777457583-95e059d581b8?auto=format&fit=crop&w=900&q=80",
    ],
    stock: 10,
    featured: true,
    bestSeller: false,
    rating: 4.9,
    numReviews: 17,
  },
  {
    name: "Dastoor Pearl White Chikankari Kurta Set",
    slug: "dastoor-pearl-white-chikankari-kurta-set",
    description:
      "Effortless everyday luxury: crisp pearl-white cotton-net Chikankari straight kurta with wide-leg culottes and hand-dyed pastel organza dupatta.",
    price: 128,
    compareAtPrice: 155,
    category: "Lawn Pret",
    fabric: "Cotton Net & Cambric",
    color: "Pearl White",
    sizes: ["XS", "S", "M", "L", "XL"],
    images: [
      "https://images.unsplash.com/photo-1496747611176-843222e1e57c?auto=format&fit=crop&w=900&q=80",
      "https://images.unsplash.com/photo-1566174053879-31528523f8ae?auto=format&fit=crop&w=900&q=80",
    ],
    stock: 28,
    featured: false,
    bestSeller: true,
    rating: 4.8,
    numReviews: 29,
  },
];

let seededOnce = false;

export async function ensureSeeded() {
  if (seededOnce) return;
  const conn = await connectDB();
  if (!conn) return;

  const productCount = await Product.countDocuments();
  if (productCount === 0) {
    await Product.insertMany(INITIAL_PRODUCTS);
  }

  const adminEmail = (process.env.ADMIN_EMAIL || "admin@mkttrading.com").toLowerCase();
  const existingAdmin = await User.findOne({ email: adminEmail });
  if (!existingAdmin) {
    const passwordHash = await hashPassword("MktAdmin@2026");
    await User.create({
      name: "MKT Trading Admin",
      email: adminEmail,
      passwordHash,
      role: "admin",
      phone: "+1 (555) 019-2834",
      shippingAddress: {
        street: "Atelier Suite 4B",
        city: "Lahore",
        state: "Punjab",
        zipCode: "54000",
        country: "Pakistan",
      },
    });
  }

  seededOnce = true;
}
