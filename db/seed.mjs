import { neon } from "@neondatabase/serverless";

const SAMPLE_WISHLISTS = [
  {
    firstName: "Clara",
    lastName: "Evergreen",
    items: ["Cozy knitted wool sweater", "Hardcover winter fairy tales", "Peppermint hot cocoa set"],
  },
  {
    firstName: "Liam",
    lastName: "Frost",
    items: ["Ice skates", "Wooden chess board", "Thermal fleece gloves", "Portable telescope"],
  },
  {
    firstName: "Maya",
    lastName: "Winter",
    items: ["Watercolor painting kit", "Vanilla cinnamon candle"],
  },
  {
    firstName: "Noah",
    lastName: "Bell",
    items: ["Acoustic guitar strings", "Noise-canceling headphones", "Leather journal"],
  },
  {
    firstName: "Sophia",
    lastName: "Starling",
    items: ["Snow globe music box", "Cashmere scarf", "Matcha whisk set", "Fairy string lights"],
  },
  {
    firstName: "Ethan",
    lastName: "Holly",
    items: ["Mechanical keyboard"],
  },
  {
    firstName: "Aria",
    lastName: "Snow",
    items: ["Polaroid instant camera", "Film pack", "Scrapbook album"],
  },
  {
    firstName: "Oliver",
    lastName: "Pine",
    items: ["Espresso grinder", "Ceramic pour-over dripper", "Holiday roast coffee beans"],
  },
  {
    firstName: "Zoe",
    lastName: "Garland",
    items: ["Plush reindeer slippers", "Gingerbread baking molds", "Apron with snowflakes", "Cookie tin"],
  },
  {
    firstName: "Lucas",
    lastName: "North",
    items: ["LEGO winter village set", "Board game night bundle"],
  },
  {
    firstName: "Hannah",
    lastName: "Carol",
    items: ["Scented pine diffuser", "Silk sleep mask", "Mystery novel"],
  },
  {
    firstName: "Julian",
    lastName: "Tinsel",
    items: ["Smartwatch band", "Running socks", "Insulated water bottle"],
  },
  {
    firstName: "Elena",
    lastName: "Kringle",
    items: ["Handcrafted wooden nutcracker", "Velvet tree skirt"],
  },
  {
    firstName: "Mateo",
    lastName: "Spark",
    items: ["Digital drawing tablet", "Stylus nibs", "Artisan sketchbook", "Fine liner pens"],
  },
  {
    firstName: "Nora",
    lastName: "Mistletoe",
    items: ["Weighted blanket", "Herbal tea sampler", "Reading lamp"],
  },
];

async function seed() {
  const databaseUrl = process.env.DATABASE_URL?.trim();
  if (!databaseUrl) {
    console.error("ERROR: DATABASE_URL is not set.");
    process.exit(1);
  }

  const sql = neon(databaseUrl);

  let inserted = 0;
  for (let i = 0; i < SAMPLE_WISHLISTS.length; i++) {
    const entry = SAMPLE_WISHLISTS[i];
    // Stagger created_at slightly so ordering is natural
    const createdAt = new Date(Date.now() - (SAMPLE_WISHLISTS.length - i) * 60_000).toISOString();
    await sql`
      INSERT INTO public.wishlists (first_name, last_name, items, created_at)
      VALUES (${entry.firstName}, ${entry.lastName}, ${entry.items}, ${createdAt}::timestamptz)
    `;
    inserted++;
  }

  const totalRes = await sql`SELECT COUNT(*)::int AS total FROM public.wishlists`;
  console.log(`Inserted ${inserted} wishlists. Total rows in public.wishlists: ${totalRes[0]?.total ?? 0}`);
}

seed().catch((err) => {
  console.error("Seed failed:", err.message);
  process.exit(1);
});
