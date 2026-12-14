import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding VELORA database...");

  const adminPassword = await bcrypt.hash("Admin@123", 12);
  const customerPassword = await bcrypt.hash("Customer@123", 12);

  const admin = await prisma.user.upsert({
    where: { email: "admin@velora.shop" },
    update: {},
    create: {
      name: "Elena Vance",
      email: "admin@velora.shop",
      passwordHash: adminPassword,
      role: "ADMIN",
      phone: "+1 (415) 555-0190",
      emailVerified: true,
    },
  });

  const customer = await prisma.user.upsert({
    where: { email: "alex@velora.shop" },
    update: {},
    create: {
      name: "Alex Mercer",
      email: "alex@velora.shop",
      passwordHash: customerPassword,
      role: "CUSTOMER",
      phone: "+1 (212) 555-0148",
      emailVerified: true,
    },
  });

  const customer2 = await prisma.user.upsert({
    where: { email: "maya@velora.shop" },
    update: {},
    create: {
      name: "Maya Lin",
      email: "maya@velora.shop",
      passwordHash: customerPassword,
      role: "CUSTOMER",
      phone: "+1 (310) 555-0182",
      emailVerified: true,
    },
  });

  // Addresses for Alex
  const existingAddresses = await prisma.address.count({ where: { userId: customer.id } });
  if (existingAddresses === 0) {
    await prisma.address.createMany({
      data: [
        {
          userId: customer.id,
          label: "Home",
          fullName: "Alex Mercer",
          phone: "+1 (212) 555-0148",
          line1: "418 Mercer Street, Apt 6B",
          line2: "SoHo",
          city: "New York",
          state: "NY",
          postalCode: "10013",
          country: "United States",
          isDefault: true,
        },
        {
          userId: customer.id,
          label: "Studio",
          fullName: "Alex Mercer",
          phone: "+1 (212) 555-0199",
          line1: "85 Broad Street, Floor 12",
          line2: "Financial District",
          city: "New York",
          state: "NY",
          postalCode: "10004",
          country: "United States",
          isDefault: false,
        },
      ],
    });
  }

  // Categories
  const categoriesData = [
    {
      name: "Electronics & Audio",
      slug: "electronics-audio",
      description: "Precision-engineered acoustic gear, ANC headphones, and smart essentials.",
      imageUrl: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=900&q=80",
      featured: true,
      sortOrder: 1,
    },
    {
      name: "Apparel & Outerwear",
      slug: "apparel-outerwear",
      description: "Tailored silhouettes crafted from organic Japanese cotton and merino wool.",
      imageUrl: "https://images.unsplash.com/photo-1551028719-00167b16eac5?auto=format&fit=crop&w=900&q=80",
      featured: true,
      sortOrder: 2,
    },
    {
      name: "Home & Living",
      slug: "home-living",
      description: "Minimalist ceramics, ambient lighting, and sculptural home objects.",
      imageUrl: "https://images.unsplash.com/photo-1513506003901-1e6a229e2d15?auto=format&fit=crop&w=900&q=80",
      featured: true,
      sortOrder: 3,
    },
    {
      name: "Bags & Accessories",
      slug: "bags-accessories",
      description: "Full-grain Italian leather totes, travel backpacks, and everyday carry.",
      imageUrl: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=900&q=80",
      featured: true,
      sortOrder: 4,
    },
    {
      name: "Watches & Wearables",
      slug: "watches-wearables",
      description: "Sapphire-crystal automatic timepieces and minimalist chronographs.",
      imageUrl: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=900&q=80",
      featured: true,
      sortOrder: 5,
    },
    {
      name: "Workspace & Desk",
      slug: "workspace-desk",
      description: "Tactile mechanical keyboards, walnut desk mats, and ergonomic studio tools.",
      imageUrl: "https://images.unsplash.com/photo-1593642632559-0c6d3fc62b89?auto=format&fit=crop&w=900&q=80",
      featured: true,
      sortOrder: 6,
    },
  ];

  const categories: Record<string, string> = {};
  for (const cat of categoriesData) {
    const created = await prisma.category.upsert({
      where: { slug: cat.slug },
      update: cat,
      create: cat,
    });
    categories[cat.slug] = created.id;
  }

  // Products
  const productsData = [
    {
      name: "Aura ANC Studio Headphones",
      slug: "aura-anc-studio-headphones",
      sku: "VLR-AUD-001",
      shortDescription: "Adaptive hybrid noise cancellation with 45-hour battery and spatial audio.",
      description:
        "Engineered with custom 40mm beryllium drivers, memory-foam lambskin ear cushions, and lossless USB-C DAC audio. Seamlessly switch between two Bluetooth 5.4 devices with crystal-clear beamforming microphones.",
      price: 329.0,
      compareAtPrice: 399.0,
      brand: "VELORA Sound",
      categoryId: categories["electronics-audio"],
      images: JSON.stringify([
        "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=1000&q=80",
        "https://images.unsplash.com/photo-1583394838336-acd977736f90?auto=format&fit=crop&w=1000&q=80",
        "https://images.unsplash.com/photo-1484704849700-f032a568e944?auto=format&fit=crop&w=1000&q=80",
      ]),
      sizes: JSON.stringify(["One Size"]),
      colors: JSON.stringify([
        { name: "Obsidian Matte", hex: "#1c1917" },
        { name: "Warm Sand", hex: "#d6c5b3" },
        { name: "Brushed Silver", hex: "#cbd5e1" },
      ]),
      tags: JSON.stringify(["wireless", "anc", "bluetooth", "audio"]),
      stock: 42,
      isFeatured: true,
      isTrending: true,
      isBestSeller: true,
      isNewArrival: false,
      ratingAvg: 4.9,
      reviewCount: 2,
    },
    {
      name: "Chronos Minimalist Automatic Watch",
      slug: "chronos-minimalist-automatic-watch",
      sku: "VLR-WTC-002",
      shortDescription: "38mm brushed titanium case with sapphire crystal and Miyota 9015 movement.",
      description:
        "A study in architectural restraint. Features an anti-reflective domed sapphire crystal, 100m water resistance, Italian vegetable-tanned quick-release leather strap, and a 42-hour power reserve.",
      price: 445.0,
      compareAtPrice: 520.0,
      brand: "VELORA Horology",
      categoryId: categories["watches-wearables"],
      images: JSON.stringify([
        "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=1000&q=80",
        "https://images.unsplash.com/photo-1524805444758-089113d48a6d?auto=format&fit=crop&w=1000&q=80",
        "https://images.unsplash.com/photo-1542496658-e33a6d0d50f6?auto=format&fit=crop&w=1000&q=80",
      ]),
      sizes: JSON.stringify(["38mm", "41mm"]),
      colors: JSON.stringify([
        { name: "Silver / Tan", hex: "#d4a373" },
        { name: "Stealth Black", hex: "#18181b" },
      ]),
      tags: JSON.stringify(["watch", "automatic", "titanium", "luxury"]),
      stock: 19,
      isFeatured: true,
      isTrending: true,
      isBestSeller: true,
      isNewArrival: true,
      ratingAvg: 4.8,
      reviewCount: 1,
    },
    {
      name: "Kyoto Merino Wool Overcoat",
      slug: "kyoto-merino-wool-overcoat",
      sku: "VLR-APP-003",
      shortDescription: "Double-faced Australian merino wool overcoat with relaxed tailored drape.",
      description:
        "Hand-finished unlined double-faced wool coat offering warmth without bulk. Designed with concealed horn buttons, deep welt pockets, and a storm-ready collar.",
      price: 289.0,
      compareAtPrice: 360.0,
      brand: "VELORA Atelier",
      categoryId: categories["apparel-outerwear"],
      images: JSON.stringify([
        "https://images.unsplash.com/photo-1551028719-00167b16eac5?auto=format&fit=crop&w=1000&q=80",
        "https://images.unsplash.com/photo-1591047139829-d91aecb6caea?auto=format&fit=crop&w=1000&q=80",
        "https://images.unsplash.com/photo-1539533018447-63fcce2678e3?auto=format&fit=crop&w=1000&q=80",
      ]),
      sizes: JSON.stringify(["XS", "S", "M", "L", "XL"]),
      colors: JSON.stringify([
        { name: "Camel", hex: "#c19a6b" },
        { name: "Charcoal", hex: "#27272a" },
        { name: "Espresso", hex: "#4a3728" },
      ]),
      tags: JSON.stringify(["coat", "merino", "outerwear", "winter"]),
      stock: 28,
      isFeatured: true,
      isTrending: false,
      isBestSeller: true,
      isNewArrival: false,
      ratingAvg: 4.9,
      reviewCount: 1,
    },
    {
      name: "Nomad Full-Grain Leather Weekender",
      slug: "nomad-leather-weekender-bag",
      sku: "VLR-BAG-004",
      shortDescription: "Carry-on compliant Italian leather duffel with padded 16-inch laptop sleeve.",
      description:
        "Crafted from drum-dyed full-grain Tuscan leather that develops a rich patina over years of travel. Includes solid brass YKK Excella zippers, luggage pass-through, and waterproof organic cotton lining.",
      price: 265.0,
      compareAtPrice: 310.0,
      brand: "VELORA Carry",
      categoryId: categories["bags-accessories"],
      images: JSON.stringify([
        "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=1000&q=80",
        "https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=1000&q=80",
        "https://images.unsplash.com/photo-1590874103328-eac38a683ce7?auto=format&fit=crop&w=1000&q=80",
      ]),
      sizes: JSON.stringify(["35L Carry-On", "45L Expedition"]),
      colors: JSON.stringify([
        { name: "Cognac", hex: "#9a4f28" },
        { name: "Midnight", hex: "#111827" },
      ]),
      tags: JSON.stringify(["leather", "travel", "duffel", "bag"]),
      stock: 15,
      isFeatured: true,
      isTrending: true,
      isBestSeller: false,
      isNewArrival: true,
      ratingAvg: 4.7,
      reviewCount: 1,
    },
    {
      name: "Solstice Alabaster Table Lamp",
      slug: "solstice-alabaster-table-lamp",
      sku: "VLR-HOM-005",
      shortDescription: "Cordless dimmable Spanish alabaster & brushed brass ambient lamp.",
      description:
        "Each shade is carved from natural veined alabaster stone, casting a warm 2700K architectural glow. Features touch-capacitive 3-stage dimming and a 36-hour USB-C rechargeable battery.",
      price: 178.0,
      compareAtPrice: 220.0,
      brand: "VELORA Living",
      categoryId: categories["home-living"],
      images: JSON.stringify([
        "https://images.unsplash.com/photo-1513506003901-1e6a229e2d15?auto=format&fit=crop&w=1000&q=80",
        "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=1000&q=80",
      ]),
      sizes: JSON.stringify(["Standard (28cm)", "Tall (38cm)"]),
      colors: JSON.stringify([
        { name: "Warm Brass", hex: "#b59449" },
        { name: "Matte Bronze", hex: "#4a3f35" },
      ]),
      tags: JSON.stringify(["lighting", "lamp", "home", "decor"]),
      stock: 34,
      isFeatured: true,
      isTrending: true,
      isBestSeller: false,
      isNewArrival: true,
      ratingAvg: 5.0,
      reviewCount: 1,
    },
    {
      name: "Kuro 75% Gasket Mechanical Keyboard",
      slug: "kuro-gasket-mechanical-keyboard",
      sku: "VLR-DSK-006",
      shortDescription: "CNC-machined anodized aluminum chassis with hot-swap tactile switches.",
      description:
        "Built for typists and engineers who value acoustic perfection. Tri-mode wireless (2.4GHz, Bluetooth 5.1, USB-C), QMK/VIA programmable, PBT dye-sub keycaps, and multi-layer Poron acoustic dampening.",
      price: 219.0,
      compareAtPrice: 259.0,
      brand: "VELORA Studio",
      categoryId: categories["workspace-desk"],
      images: JSON.stringify([
        "https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=1000&q=80",
        "https://images.unsplash.com/photo-1595225476474-87563907a212?auto=format&fit=crop&w=1000&q=80",
      ]),
      sizes: JSON.stringify(["Linear Red", "Tactile Brown", "Silent Tactile"]),
      colors: JSON.stringify([
        { name: "Anodized Slate", hex: "#334155" },
        { name: "Chalk White", hex: "#f1f5f9" },
      ]),
      tags: JSON.stringify(["keyboard", "mechanical", "desk", "wireless"]),
      stock: 25,
      isFeatured: false,
      isTrending: true,
      isBestSeller: true,
      isNewArrival: true,
      ratingAvg: 4.9,
      reviewCount: 1,
    },
    {
      name: "Pulse True Wireless Earbuds Pro",
      slug: "pulse-true-wireless-earbuds-pro",
      sku: "VLR-AUD-007",
      shortDescription: "IPX5 sweatproof audiophile earbuds with Qi2 wireless charging case.",
      description:
        "Pocket-sized acoustic clarity with 11mm dynamic drivers, adaptive transparency mode, and 32 hours total playback time.",
      price: 169.0,
      compareAtPrice: 199.0,
      brand: "VELORA Sound",
      categoryId: categories["electronics-audio"],
      images: JSON.stringify([
        "https://images.unsplash.com/photo-1590658268037-6bf12165a8df?auto=format&fit=crop&w=1000&q=80",
        "https://images.unsplash.com/photo-1606220588913-b3aacb4d2f46?auto=format&fit=crop&w=1000&q=80",
      ]),
      sizes: JSON.stringify(["One Size"]),
      colors: JSON.stringify([
        { name: "Graphite", hex: "#27272a" },
        { name: "Porcelain", hex: "#fafaf9" },
      ]),
      tags: JSON.stringify(["earbuds", "audio", "wireless"]),
      stock: 60,
      isFeatured: false,
      isTrending: true,
      isBestSeller: true,
      isNewArrival: false,
      ratingAvg: 4.6,
      reviewCount: 0,
    },
    {
      name: "Sora Selvedge Denim Overshirt",
      slug: "sora-selvedge-denim-overshirt",
      sku: "VLR-APP-008",
      shortDescription: "12oz Kurabo Mills Japanese selvedge cotton shirt-jacket.",
      description:
        "Woven on vintage shuttle looms in Okayama, pre-washed for zero shrinkage and effortless layering over tees or knitwear.",
      price: 145.0,
      compareAtPrice: null,
      brand: "VELORA Atelier",
      categoryId: categories["apparel-outerwear"],
      images: JSON.stringify([
        "https://images.unsplash.com/photo-1576995853123-5a10305d93c0?auto=format&fit=crop&w=1000&q=80",
        "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=1000&q=80",
      ]),
      sizes: JSON.stringify(["S", "M", "L", "XL"]),
      colors: JSON.stringify([
        { name: "Raw Indigo", hex: "#1e3a5f" },
        { name: "Washed Sage", hex: "#5f7161" },
      ]),
      tags: JSON.stringify(["denim", "overshirt", "apparel"]),
      stock: 37,
      isFeatured: false,
      isTrending: false,
      isBestSeller: false,
      isNewArrival: true,
      ratingAvg: 4.7,
      reviewCount: 0,
    },
    {
      name: "Artisan Pour-Over Ceramic Carafe Set",
      slug: "artisan-pour-over-ceramic-carafe",
      sku: "VLR-HOM-009",
      shortDescription: "Hand-thrown stoneware dripper and thermal server for ritual coffee.",
      description:
        "High-fired speckled stoneware retains optimal brewing temperature. Dishwasher safe and compatible with standard V60 #02 paper filters.",
      price: 84.0,
      compareAtPrice: 98.0,
      brand: "VELORA Living",
      categoryId: categories["home-living"],
      images: JSON.stringify([
        "https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=1000&q=80",
        "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=1000&q=80",
      ]),
      sizes: JSON.stringify(["600ml Server"]),
      colors: JSON.stringify([
        { name: "Oatmeal Speckle", hex: "#e7e0d3" },
        { name: "Basalt Black", hex: "#292524" },
      ]),
      tags: JSON.stringify(["coffee", "ceramic", "kitchen", "home"]),
      stock: 50,
      isFeatured: false,
      isTrending: true,
      isBestSeller: true,
      isNewArrival: false,
      ratingAvg: 4.9,
      reviewCount: 0,
    },
    {
      name: "Apex Tech Commuter Backpack 22L",
      slug: "apex-tech-commuter-backpack",
      sku: "VLR-BAG-010",
      shortDescription: "Weatherproof 840D ballistic nylon pack with magnetic Fidlock buckles.",
      description:
        "Designed for daily studio commutes and short flights. Features dedicated suspended 16-inch laptop vault, hidden passport pocket, and breathable contoured back panel.",
      price: 195.0,
      compareAtPrice: 235.0,
      brand: "VELORA Carry",
      categoryId: categories["bags-accessories"],
      images: JSON.stringify([
        "https://images.unsplash.com/photo-1622560480605-d83c853bc5c3?auto=format&fit=crop&w=1000&q=80",
        "https://images.unsplash.com/photo-1581605405669-fcdf81165afa?auto=format&fit=crop&w=1000&q=80",
      ]),
      sizes: JSON.stringify(["22L", "28L"]),
      colors: JSON.stringify([
        { name: "Jet Black", hex: "#09090b" },
        { name: "Olive Slate", hex: "#4d5d53" },
      ]),
      tags: JSON.stringify(["backpack", "commuter", "laptop", "waterproof"]),
      stock: 22,
      isFeatured: true,
      isTrending: false,
      isBestSeller: true,
      isNewArrival: false,
      ratingAvg: 4.8,
      reviewCount: 0,
    },
    {
      name: "Walnut & Merino Felt Desk Mat",
      slug: "walnut-merino-felt-desk-mat",
      sku: "VLR-DSK-011",
      shortDescription: "German merino wool desk pad anchored with American black walnut trim.",
      description:
        "Defines your workspace while cushioning wrists and dampening desk acoustics. Includes hidden magnetic cable channel.",
      price: 79.0,
      compareAtPrice: null,
      brand: "VELORA Studio",
      categoryId: categories["workspace-desk"],
      images: JSON.stringify([
        "https://images.unsplash.com/photo-1593642632559-0c6d3fc62b89?auto=format&fit=crop&w=1000&q=80",
        "https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?auto=format&fit=crop&w=1000&q=80",
      ]),
      sizes: JSON.stringify(["Medium (70x30cm)", "Large (90x40cm)"]),
      colors: JSON.stringify([
        { name: "Anthracite", hex: "#3f3f46" },
        { name: "Heather Grey", hex: "#a1a1aa" },
      ]),
      tags: JSON.stringify(["desk", "workspace", "felt", "walnut"]),
      stock: 48,
      isFeatured: false,
      isTrending: false,
      isBestSeller: false,
      isNewArrival: true,
      ratingAvg: 4.8,
      reviewCount: 0,
    },
    {
      name: "Stratos Titanium Smartwatch Band & Case",
      slug: "stratos-titanium-smartwatch-kit",
      sku: "VLR-WTC-012",
      shortDescription: "Grade-5 titanium link bracelet with micro-adjust clasp for Apple Watch Ultra.",
      description:
        "Precision-milled links with diamond-like carbon coating for extreme scratch resistance and seamless integration.",
      price: 135.0,
      compareAtPrice: 165.0,
      brand: "VELORA Horology",
      categoryId: categories["watches-wearables"],
      images: JSON.stringify([
        "https://images.unsplash.com/photo-1508685096489-7aacd43bd3b1?auto=format&fit=crop&w=1000&q=80",
        "https://images.unsplash.com/photo-1579586337278-3befd40fd17a?auto=format&fit=crop&w=1000&q=80",
      ]),
      sizes: JSON.stringify(["41mm/42mm", "45mm/49mm"]),
      colors: JSON.stringify([
        { name: "Natural Titanium", hex: "#9ca3af" },
        { name: "DLC Black", hex: "#18181b" },
      ]),
      tags: JSON.stringify(["watch", "titanium", "band", "wearable"]),
      stock: 30,
      isFeatured: false,
      isTrending: true,
      isBestSeller: false,
      isNewArrival: true,
      ratingAvg: 4.7,
      reviewCount: 0,
    },
  ];

  const createdProducts: Record<string, { id: string; name: string; slug: string; sku: string; price: number; images: string }> = {};
  for (const prod of productsData) {
    const p = await prisma.product.upsert({
      where: { slug: prod.slug },
      update: prod,
      create: prod,
    });
    createdProducts[prod.slug] = p;
  }

  // Coupons
  const couponsData = [
    {
      code: "WELCOME15",
      description: "15% off your first order over $50",
      discountType: "PERCENTAGE",
      discountValue: 15,
      minOrderAmount: 50,
      maxDiscount: 100,
      usageLimit: 500,
      active: true,
    },
    {
      code: "VELORA25",
      description: "$25 instant savings on orders $150+",
      discountType: "FIXED",
      discountValue: 25,
      minOrderAmount: 150,
      maxDiscount: null,
      usageLimit: 300,
      active: true,
    },
    {
      code: "VIP30",
      description: "30% off luxury orders $250+",
      discountType: "PERCENTAGE",
      discountValue: 30,
      minOrderAmount: 250,
      maxDiscount: 150,
      usageLimit: 100,
      active: true,
    },
  ];

  for (const coupon of couponsData) {
    await prisma.coupon.upsert({
      where: { code: coupon.code },
      update: coupon,
      create: coupon,
    });
  }

  // Reviews
  const existingReviews = await prisma.review.count();
  if (existingReviews === 0) {
    await prisma.review.createMany({
      data: [
        {
          productId: createdProducts["aura-anc-studio-headphones"].id,
          userId: customer.id,
          authorName: "Alex Mercer",
          rating: 5,
          title: "Studio-grade clarity on long flights",
          comment:
            "The beryllium drivers deliver tight bass without muddying vocals, and the ANC silenced a 9-hour transatlantic flight effortlessly.",
          verifiedPurchase: true,
          approved: true,
        },
        {
          productId: createdProducts["aura-anc-studio-headphones"].id,
          userId: customer2.id,
          authorName: "Maya Lin",
          rating: 5,
          title: "Most comfortable headphones I own",
          comment:
            "Zero clamping fatigue even after a full workday. Warm Sand colorway looks sculptural on my desk.",
          verifiedPurchase: true,
          approved: true,
        },
        {
          productId: createdProducts["chronos-minimalist-automatic-watch"].id,
          userId: customer.id,
          authorName: "Alex Mercer",
          rating: 5,
          title: "Sweeping second hand and featherweight titanium",
          comment:
            "Wears effortlessly under a cuff and keeps +3s/day accuracy. Truly punches way above its price.",
          verifiedPurchase: true,
          approved: true,
        },
        {
          productId: createdProducts["kyoto-merino-wool-overcoat"].id,
          userId: customer2.id,
          authorName: "Maya Lin",
          rating: 5,
          title: "Tailoring feels bespoke",
          comment:
            "The drape on the Camel wool overcoat is incredible. Warm in 35°F wind yet breathable indoors.",
          verifiedPurchase: true,
          approved: true,
        },
        {
          productId: createdProducts["nomad-leather-weekender-bag"].id,
          userId: customer.id,
          authorName: "Alex Mercer",
          rating: 5,
          title: "Built like heirloom luggage",
          comment:
            "Fits 4 days of clothes plus my 16-inch MacBook Pro with room to spare. The leather smells amazing.",
          verifiedPurchase: true,
          approved: true,
        },
        {
          productId: createdProducts["solstice-alabaster-table-lamp"].id,
          userId: customer2.id,
          authorName: "Maya Lin",
          rating: 5,
          title: "Transforms the entire living room mood",
          comment:
            "Real veined stone and warm cordless dimming. I move it from my dining table to reading nook every evening.",
          verifiedPurchase: true,
          approved: true,
        },
        {
          productId: createdProducts["kuro-gasket-mechanical-keyboard"].id,
          userId: admin.id,
          authorName: "Elena Vance",
          rating: 5,
          title: "Thocky acoustics out of the box",
          comment:
            "The aluminum frame has serious heft and zero hollow ping. QMK/VIA worked instantly.",
          verifiedPurchase: true,
          approved: true,
        },
      ],
    });
  }

  // Sample Orders for Analytics & Order History
  const existingOrders = await prisma.order.count();
  if (existingOrders === 0) {
    const addr1 = JSON.stringify({
      fullName: "Alex Mercer",
      phone: "+1 (212) 555-0148",
      line1: "418 Mercer Street, Apt 6B",
      city: "New York",
      state: "NY",
      postalCode: "10013",
      country: "United States",
    });

    const p1 = createdProducts["aura-anc-studio-headphones"];
    const p2 = createdProducts["chronos-minimalist-automatic-watch"];
    const p3 = createdProducts["solstice-alabaster-table-lamp"];

    await prisma.order.create({
      data: {
        orderNumber: "VLR-2026-1001",
        userId: customer.id,
        customerEmail: customer.email,
        customerName: customer.name,
        status: "DELIVERED",
        paymentMethod: "STRIPE",
        paymentStatus: "PAID",
        paymentIntentId: "pi_velora_demo_1001",
        subtotal: 329.0,
        discountAmount: 49.35,
        shippingCost: 0,
        taxAmount: 22.37,
        total: 302.02,
        couponCode: "WELCOME15",
        shippingAddress: addr1,
        billingAddress: addr1,
        trackingNumber: "1Z999AA10123456784",
        estimatedDelivery: "Delivered",
        createdAt: new Date(Date.now() - 12 * 24 * 60 * 60 * 1000),
        items: {
          create: [
            {
              productId: p1.id,
              productName: p1.name,
              productSlug: p1.slug,
              productImage: JSON.parse(p1.images)[0],
              sku: p1.sku,
              price: p1.price,
              quantity: 1,
              selectedSize: "One Size",
              selectedColor: "Obsidian Matte",
            },
          ],
        },
        statusHistory: {
          create: [
            { status: "CONFIRMED", message: "Order placed and payment verified", location: "New York, NY" },
            { status: "PROCESSING", message: "Packed at VELORA Fulfillment Center", location: "Newark, NJ" },
            { status: "SHIPPED", message: "Picked up by Express Courier", location: "Jersey City, NJ" },
            { status: "DELIVERED", message: "Delivered to front desk", location: "New York, NY" },
          ],
        },
      },
    });

    await prisma.order.create({
      data: {
        orderNumber: "VLR-2026-1002",
        userId: customer.id,
        customerEmail: customer.email,
        customerName: customer.name,
        status: "SHIPPED",
        paymentMethod: "STRIPE",
        paymentStatus: "PAID",
        paymentIntentId: "pi_velora_demo_1002",
        subtotal: 623.0,
        discountAmount: 25.0,
        shippingCost: 0,
        taxAmount: 47.84,
        total: 645.84,
        couponCode: "VELORA25",
        shippingAddress: addr1,
        billingAddress: addr1,
        trackingNumber: "1Z999AA10123459921",
        estimatedDelivery: "Arriving in 2 days",
        createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
        items: {
          create: [
            {
              productId: p2.id,
              productName: p2.name,
              productSlug: p2.slug,
              productImage: JSON.parse(p2.images)[0],
              sku: p2.sku,
              price: p2.price,
              quantity: 1,
              selectedSize: "38mm",
              selectedColor: "Silver / Tan",
            },
            {
              productId: p3.id,
              productName: p3.name,
              productSlug: p3.slug,
              productImage: JSON.parse(p3.images)[0],
              sku: p3.sku,
              price: p3.price,
              quantity: 1,
              selectedSize: "Standard (28cm)",
              selectedColor: "Warm Brass",
            },
          ],
        },
        statusHistory: {
          create: [
            { status: "CONFIRMED", message: "Order confirmed", location: "New York, NY" },
            { status: "PROCESSING", message: "Quality inspection complete", location: "Newark, NJ" },
            { status: "SHIPPED", message: "In transit to Manhattan hub", location: "Secaucus, NJ" },
          ],
        },
      },
    });

    await prisma.order.create({
      data: {
        orderNumber: "VLR-2026-1003",
        userId: customer2.id,
        customerEmail: customer2.email,
        customerName: customer2.name,
        status: "PROCESSING",
        paymentMethod: "COD",
        paymentStatus: "PENDING",
        subtotal: 289.0,
        discountAmount: 0,
        shippingCost: 0,
        taxAmount: 23.12,
        total: 312.12,
        shippingAddress: JSON.stringify({
          fullName: "Maya Lin",
          phone: "+1 (310) 555-0182",
          line1: "1204 Abbot Kinney Blvd",
          city: "Venice",
          state: "CA",
          postalCode: "90291",
          country: "United States",
        }),
        billingAddress: JSON.stringify({
          fullName: "Maya Lin",
          phone: "+1 (310) 555-0182",
          line1: "1204 Abbot Kinney Blvd",
          city: "Venice",
          state: "CA",
          postalCode: "90291",
          country: "United States",
        }),
        trackingNumber: "VLR-TRK-88210",
        estimatedDelivery: "3–5 business days",
        createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
        items: {
          create: [
            {
              productId: createdProducts["kyoto-merino-wool-overcoat"].id,
              productName: createdProducts["kyoto-merino-wool-overcoat"].name,
              productSlug: createdProducts["kyoto-merino-wool-overcoat"].slug,
              productImage: JSON.parse(createdProducts["kyoto-merino-wool-overcoat"].images)[0],
              sku: createdProducts["kyoto-merino-wool-overcoat"].sku,
              price: createdProducts["kyoto-merino-wool-overcoat"].price,
              quantity: 1,
              selectedSize: "M",
              selectedColor: "Camel",
            },
          ],
        },
        statusHistory: {
          create: [
            { status: "CONFIRMED", message: "COD Order confirmed", location: "Venice, CA" },
            { status: "PROCESSING", message: "Garment steaming & packaging", location: "Los Angeles, CA" },
          ],
        },
      },
    });

    // Wishlist item for Alex
    await prisma.wishlistItem.create({
      data: {
        userId: customer.id,
        productId: createdProducts["nomad-leather-weekender-bag"].id,
      },
    });
  }

  console.log("VELORA database seeded successfully!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
