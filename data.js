/**
 * =========================================================================
 *  ASLAMDO4050A // GAME CARD CONFIGURATION
 *  Edit your profile, IDs, rig specs, socials, UPI info, and screenshots here.
 *  No build step required — save this file and refresh your browser!
 * =========================================================================
 */

window.GAME_CARD_DATA = {
  profile: {
    tag: "AslamDo4050A",
    callsign: "4050A",
    bio: "RESPECT ALL GAMES 🗿",
    nowPlaying: "tell me we will play that 😁",
    locationLabel: "IST • India",
    contact: "shahananazeer010@gmail.com",
    squadNote: "Online from 9 am to 12 midnight.",
    // 24-hour IST schedule window (09:00 to 24:00)
    squadHours: {
      startHour: 9,
      endHour: 24,
      timezone: "Asia/Kolkata",
      tzLabel: "IST",
    },
    lastUpdated: "24 December 2026",
  },

  /**
   * Top 3 Champion Podium — displayed in a glowing #1 / #2 / #3 row above the full roster.
   * Exact game names matching entries in `games`.
   */
  topThree: ["Free Fire", "Clash of Clans", "Hill Climb Racing 2"],

  /**
   * Auto-scrolling highlight reel right below the hero stats strip.
   * Add/remove entries anytime: { game, src, caption }
   */
  highlights: [
    { game: "Free Fire", src: "img/ff_11.jpg", caption: "Free Fire — THEGODJOD Profile" },
    { game: "Clash of Clans", src: "img/coc_12.jpg", caption: "Clash of Clans — TH 19 Max" },
    { game: "Hill Climb Racing 2", src: "img/hcr2_1.jpg", caption: "Hill Climb Racing 2 — AslamMAX" },
    { game: "Crazy Dino Park", src: "img/dino_1.jpg", caption: "Crazy Dino Park — Highlight" },
    { game: "Free Fire", src: "img/ff_12.jpg", caption: "Free Fire — Highlight 02" },
    { game: "Clash of Clans", src: "img/coc_14.jpg", caption: "Clash of Clans — Highlight 02" },
    { game: "Hill Climb Racing 2", src: "img/hcr2_3.jpg", caption: "Hill Climb Racing 2 — Highlight 03" },
    { game: "Free Fire", src: "img/ff_14.jpg", caption: "Free Fire — Highlight 03" },
    { game: "Clash of Clans", src: "img/coc_11.jpg", caption: "Clash of Clans — Highlight 03" },
    { game: "Crazy Dino Park", src: "img/dino_3.jpg", caption: "Crazy Dino Park — Highlight 03" },
  ],

  /**
   * YouTube channel showcase (@Mallu_univerzzz).
   * Paste any YouTube video ID (the part after v=) into `videos` to show embedded clips!
   * Example: { id: "dQw4w9WgXcQ", title: "My Best Free Fire Clutch" }
   */
  youtube: {
    channelName: "Mallu universe",
    handle: "@Mallu_univerzzz",
    url: "https://www.youtube.com/@Mallu_univerzzz",
    tagline: "Gameplay clips, highlights, edits & late-night squad chaos.",
    stats: {
      subscribers: "2.53K",
      totalViews: "6,286,729",
      videos: "80",
      joined: "Nov 18, 2025",
    },
    videos: [],
  },

  /**
   * Background music playlist for the floating mini-player.
   * Drop .mp3/.m4a/.ogg/.wav files inside the `music/` folder and add them here!
   */
  music: [
    {
      title: "Lobby Vibes",
      src: "music/lobby_vibes.mp3",
    },
    {
      title: "Midnight Chill",
      src: "music/midnight_chill.mp3",
    },
    {
      title: "Boss Symphony",
      src: "music/boss_symphony.mp3",
    },
  ],

  /**
   * Achievements & Trophy Wall — flex your real milestones!
   */
  achievements: [
    { icon: "🔥", title: "Prime 8 Max", game: "Free Fire • THEGODJOD", detail: "Level 60 veteran profile", accent: "#ff7b29", rarity: "LEGENDARY" },
    { icon: "👑", title: "Town Hall 19 Max", game: "Clash of Clans", detail: "Level 189 maxed village", accent: "#ffd34d", rarity: "MYTHIC" },
    { icon: "🏎️", title: "215 MP Streak", game: "Hill Climb Racing 2", detail: "All cars unlocked • GP 5398", accent: "#ff4f6d", rarity: "EPIC" },
    { icon: "🎮", title: "18-Game Arsenal", game: "All Platforms", detail: "Mobile, PC & Console gamer", accent: "#3de8ff", rarity: "MASTER" },
    { icon: "💻", title: "Triple Rig Setup", game: "LOQ • S26 • Tab A9+", detail: "₹1.50L Laptop • ₹1L S26 • Tab A9+", accent: "#b86bff", rarity: "ELITE" },
    { icon: "🕘", title: "15-Hour Lobby", game: "Daily Schedule", detail: "Online 9 AM – 12 AM IST", accent: "#5cff9d", rarity: "ACTIVE" },
  ],

  /**
   * Live neon accent theme presets.
   */
  palettes: [
    { id: "cyber", name: "Cyber Neon", c1: "#3de8ff", c2: "#ff4fd8" },
    { id: "s26", name: "S26 Purple", c1: "#b86bff", c2: "#ff70d9" },
    { id: "crimson", name: "Crimson Val", c1: "#ff4655", c2: "#ff9b3d" },
    { id: "emerald", name: "Emerald MC", c1: "#5cff9d", c2: "#3de8ff" },
    { id: "gold", name: "Champion Gold", c1: "#ffd34d", c2: "#ff7b29" },
  ],

  /**
   * Storefront items (#store page).
   * Add your listings directly here — or use the "+ List Item" tool on the Store page
   * and click "Export for data.js" to paste them here permanently for all visitors!
   *
   * Item shape:
   * {
   *   id: "item-1",
   *   title: "Item Name",
   *   category: "Gaming Gear" | "Digital / In-Game" | "Merch" | "Accessories" | "Other",
   *   price: 999,
   *   status: "In Stock" | "Limited" | "Sold Out",
   *   description: "Short description of the item.",
   *   image: "img/your_item.jpg", // optional
   *   featured: false,
   * }
   */
  store: [],

  /**
   * Gaming setup / battlestation rigs.
   * Each device card shows a transparent cutout image + glowing price pill + specs grid.
   */
  setup: [
    {
      unit: "RIG 01 // PC",
      name: "Lenovo LOQ",
      subtitle: "Ryzen 7 • RTX 3050 • 144 Hz Gaming Laptop",
      badge: "Primary Laptop",
      price: "₹1.50 Lakh",
      image: "img/setup_loq.png",
      imageAlt: "Lenovo LOQ gaming laptop with purple RGB keyboard",
      accent: "#3de8ff",
      accent2: "#ff4fd8",
      specs: [
        { label: "Processor", value: "AMD Ryzen 7", bar: 86 },
        { label: "Graphics", value: "RTX 3050 • 6 GB VRAM", bar: 78 },
        { label: "Memory", value: "16 GB DDR5 RAM", bar: 82 },
        { label: "Storage", value: "1 TB SSD", bar: 92 },
        { label: "Display", value: "144 Hz High-Refresh Panel", bar: 92 },
        { label: "Price", value: "₹1.50 Lakh", bar: 90 },
      ],
    },
    {
      unit: "RIG 02 // MOBILE",
      name: "Samsung Galaxy S26",
      subtitle: "Purple • Exynos 2600 (2nm) • 120 Hz Dynamic AMOLED 2X",
      badge: "Purple Edition",
      price: "₹1 Lakh",
      image: "img/setup_s26.png",
      imageAlt: "Samsung Galaxy S26 smartphone in Purple color",
      accent: "#b86bff",
      accent2: "#e0b3ff",
      specs: [
        { label: "Processor", value: "Exynos 2600 (2nm)", bar: 95 },
        { label: "Memory", value: "12 GB RAM", bar: 88 },
        { label: "Storage", value: "256 GB Storage", bar: 88 },
        { label: "Display", value: "120 Hz Dynamic AMOLED 2X", bar: 94 },
        { label: "Camera", value: "50 MP + 24 MP + 12 MP • 8K Video", bar: 92 },
        { label: "Battery", value: "4300 mAh", bar: 84 },
        { label: "Software / OS", value: "One UI 9.5 • Android 17", bar: 96 },
        { label: "Finish", value: "Purple", bar: 100 },
        { label: "Price", value: "₹1 Lakh", bar: 90, span: 2 },
      ],
    },
    {
      unit: "RIG 03 // TABLET",
      name: "Samsung Galaxy Tab A9+",
      subtitle: "11-inch Budget Tablet • Snapdragon 695 5G • 90 Hz LCD",
      badge: "Big Screen",
      price: "₹30K",
      image: "img/setup_tab_a9plus.png",
      imageAlt: "Samsung Galaxy Tab A9+ 11-inch tablet",
      accent: "#5cff9d",
      accent2: "#3de8ff",
      specs: [
        { label: "Display", value: "11-inch • 90 Hz LCD", bar: 82 },
        { label: "Processor", value: "Snapdragon 695 5G", bar: 76 },
        { label: "Storage", value: "256 GB Storage", bar: 88 },
        { label: "Audio", value: "Quad Speakers", bar: 88 },
        { label: "Battery", value: "7,040 mAh", bar: 90 },
        { label: "Price", value: "₹30,000 (30K)", bar: 80 },
      ],
    },
  ],

  /**
   * Social links — icons loaded from img/ic_<icon>.png
   */
  socials: [
    {
      name: "Instagram",
      handle: "@_achiluhh_",
      url: "https://www.instagram.com/_achiluhh_",
      icon: "img/ic_instagram.png",
      accent: "#ff4fa3",
    },
    {
      name: "YouTube",
      handle: "@Mallu_univerzzz",
      url: "https://www.youtube.com/@Mallu_univerzzz",
      icon: "img/ic_youtube.png",
      accent: "#ff4444",
    },
    {
      name: "Discord",
      handle: "AslamDo4050A",
      url: "https://discord.com/users/928528046280040509",
      icon: "img/ic_discord.png",
      accent: "#7b8cff",
    },
    {
      name: "Snapchat",
      handle: "aslamdo4050a",
      url: "https://www.snapchat.com/add/aslamdo4050a",
      icon: "img/ic_snapchat.png",
      accent: "#ffe63b",
    },
    {
      name: "Twitch",
      handle: "aslamdo4050a5001",
      url: "https://www.twitch.tv/aslamdo4050a5001",
      icon: "img/ic_twitch.png",
      accent: "#a970ff",
    },
    {
      name: "WhatsApp",
      handle: "+91 62823 14776",
      url: "https://wa.me/916282314776",
      phone: "916282314776",
      icon: "img/ic_whatsapp.png",
      accent: "#25d366",
    },
  ],

  /**
   * Voluntary UPI Support QR cards.
   */
  payments: [
    {
      app: "Google Pay",
      upi: "shahananazeer010@oksbi",
      qr: "img/qr_gpay.png",
      alt: "UPI QR code to pay Aslam, UPI ID shahananazeer010@oksbi",
      accent: "#3de8ff",
      tag: "GPay / Any UPI",
    },
    {
      app: "FamApp",
      upi: "aslamdo4050a@fam",
      qr: "img/qr_fam.png",
      alt: "UPI QR code to pay Aslam, UPI ID aslamdo4050a@fam",
      accent: "#ff9b3d",
      tag: "FamPay / Any UPI",
    },
  ],

  /**
   * Games Roster.
   *
   * Fields:
   *  - name: Display title
   *  - id: Your in-game ID (leave "" for single-player story game, or "Add your ..." for pending)
   *  - status: "active" | "missing" | "story"  (optional — auto-detected from id if omitted)
   *  - image: Cover art path inside img/
   *  - alt: Image description for accessibility
   *  - platforms: Array of tags from ["Mobile", "PC", "Console"]
   *  - genre: Short subtitle badge
   *  - accent: Hex color for card neon rim & holographic tint
   *  - notes: Optional player stats / account details
   *  - featured: Highlight with holographic "PRO FILE" badge
   *  - objectPosition: CSS object-position for cover crop (default "center")
   *  - screenshots: Array of gameplay screenshot paths for the fullscreen gallery
   */
  games: [
    {
      name: "Free Fire",
      id: "2000308139",
      image: "img/freefire.jpg",
      alt: "A squad in bright outfits and masks holding weapons",
      platforms: ["Mobile"],
      genre: "Battle Royale",
      accent: "#ff7b29",
      featured: true,
      miniGame: "aim",
      notes: "Fast-paced CS & BR action — always ready to rush with THEGODJOD.",
      badges: ["THEGODJOD", "Lvl 60", "Prime 8 Max"],
      screenshots: [
        "img/ff_11.jpg",
        "img/ff_12.jpg",
        "img/ff_14.jpg",
        "img/ff_3.jpg",
        "img/ff_13.jpg",
        "img/ff_9.jpg",
        "img/ff_8.jpg",
        "img/ff_10.jpg",
        "img/ff_5.jpg",
        "img/ff_1.jpg",
        "img/ff_6.jpg",
        "img/ff_4.jpg",
        "img/ff_2.jpg",
        "img/ff_7.jpg",
        "img/ff_15.jpg",
      ],
    },
    {
      name: "Clash of Clans",
      id: "#QPVY89YGY",
      image: "img/clashofclans.jpg",
      alt: "Barbarians, goblins and giants charging through snow",
      platforms: ["Mobile"],
      genre: "Strategy",
      accent: "#ffd34d",
      featured: true,
      notes: "Maxed Town Hall 19 village — wars, raids & clan strategy.",
      badges: ["Lvl 189", "TH 19 Max"],
      screenshots: [
        "img/coc_12.jpg",
        "img/coc_14.jpg",
        "img/coc_11.jpg",
        "img/coc_6.jpg",
        "img/coc_9.jpg",
        "img/coc_1.jpg",
        "img/coc_7.jpg",
        "img/coc_2.jpg",
        "img/coc_13.jpg",
        "img/coc_4.jpg",
        "img/coc_5.jpg",
        "img/coc_10.jpg",
        "img/coc_8.jpg",
      ],
    },
    {
      name: "BGMI",
      id: "55718189184",
      image: "img/bgmi.jpg",
      alt: "A helmeted soldier with a rifle behind the Battlegrounds Mobile India logo",
      platforms: ["Mobile"],
      genre: "Battle Royale",
      accent: "#f5b041",
      miniGame: "aim",
      notes: "Classic squad drops, sniper fights & clutch final circles.",
      badges: ["AslamDo4050A"],
      screenshots: [],
    },
    {
      name: "Hill Climb Racing 2",
      id: "0d834e02-1a82-46fb-9570-951718949348",
      image: "img/hillclimbingracing2.jpg",
      alt: "Cartoon cars and bikes jumping over mountains",
      platforms: ["Mobile"],
      genre: "Arcade Racing",
      accent: "#ff4f6d",
      featured: true,
      notes: "All cars unlocked & stacked garage — chasing crazy stunt records.",
      badges: ["AslamMAX", "All Cars", "GP 5398", "215 Streak"],
      screenshots: [
        "img/hcr2_1.jpg",
        "img/hcr2_2.jpg",
        "img/hcr2_3.jpg",
        "img/hcr2_5.jpg",
        "img/hcr2_6.jpg",
        "img/hcr2_7.jpg",
        "img/hcr2_8.jpg",
      ],
    },
    {
      name: "Crazy Dino Park",
      id: "#83-926b-95b2",
      image: "img/crazydinopark.jpg",
      alt: "A dinosaur skeleton buried in brown earth",
      platforms: ["Mobile"],
      genre: "Sim / Tycoon",
      accent: "#7dff8a",
      notes: "Digging fossils, hatching dinos & building the ultimate park.",
      badges: ["AslamDo4050A"],
      screenshots: [
        "img/dino_1.jpg",
        "img/dino_2.jpg",
        "img/dino_3.jpg",
        "img/dino_4.jpg",
        "img/dino_5.jpg",
        "img/dino_6.jpg",
        "img/dino_7.jpg",
        "img/dino_8.jpg",
        "img/dino_9.jpg",
        "img/dino_10.jpg",
        "img/dino_11.jpg",
        "img/dino_12.jpg",
      ],
    },
    {
      name: "GTA V",
      id: "AslamDo4050A",
      image: "img/gta5.jpg",
      alt: "Grand Theft Auto V artwork: a collage of characters and vehicles",
      platforms: ["PC", "Console"],
      genre: "Open World",
      accent: "#ff9b3d",
      notes: "Cruising Los Santos, heists & late-night chaos with the squad.",
      screenshots: [],
    },
    {
      name: "Red Dead Redemption 2",
      id: "AslamDo4050A",
      image: "img/rdr2.jpg",
      alt: "Red Dead Redemption 2 artwork: outlaws silhouetted against an orange sun",
      platforms: ["PC", "Console"],
      genre: "Action Adventure",
      accent: "#ff4747",
      notes: "Outlaw life on the open frontier — pure story masterpiece.",
      screenshots: [],
    },
    {
      name: "Spider-Man 2",
      id: "",
      status: "story",
      image: "img/spiderman2.jpg",
      alt: "Two Spider-Man heroes swinging against a red background",
      platforms: ["PC", "Console"],
      genre: "Story Mode",
      accent: "#ff385c",
      notes: "Swinging through NYC in cinematic solo hero action.",
      screenshots: [],
    },
    {
      name: "Minecraft Java",
      id: "AslamDo4050A",
      image: "img/minecraft.jpg",
      alt: "Blocky characters and animals on a green cliff",
      platforms: ["PC"],
      genre: "Sandbox",
      accent: "#4ce67c",
      playUrl: "https://classic.minecraft.net",
      playLabel: "Play Classic",
      notes: "PC survival worlds, creative builds & modded adventures.",
      screenshots: [],
    },
    {
      name: "Minecraft Bedrock / PE",
      id: "AslamDo4050A",
      image: "img/minecraft_be_pe.jpg",
      alt: "Blocky heroes running through a bright landscape",
      platforms: ["Mobile", "PC"],
      genre: "Sandbox",
      accent: "#3be3b0",
      notes: "Cross-play pocket worlds anytime, anywhere with friends.",
      screenshots: [],
    },
    {
      name: "Pokémon GO",
      id: "AslamDo4050A",
      image: "img/pokemongo.jpg",
      alt: "Many Pokémon gathered on grass for the Pokémon GO 10th anniversary",
      platforms: ["Mobile"],
      genre: "AR Adventure",
      accent: "#ffe045",
      notes: "355.7 km walked with Zygarde — hunting shiny & legendary spawns.",
      badges: ["Lvl 33", "407 Dex", "3 Legendaries"],
      screenshots: [
        { src: "img/pokemongo/pg_3_profile.jpg", caption: "Trainer Profile — Lvl 33 • Zygarde Buddy • 355.7 km walked" },
        { src: "img/pokemongo/pg_2_legendaries.jpg", caption: "Legendaries — Kubfu, Shiny Zapdos (2302) & Zygarde" },
        { src: "img/pokemongo/pg_4_pokedex.jpg", caption: "Pokédex — 407 Caught across Kanto to Kalos" },
        { src: "img/pokemongo/pg_1_map.jpg", caption: "Exploring the Map — Level 33 Trainer" },
        { src: "img/pokemongo/pg_5_storage.jpg", caption: "Pokémon Storage — 468 / 475 Pokémon" },
      ],
    },
    {
      name: "eFootball",
      id: "AslamDo4050A",
      image: "img/efootball.jpg",
      alt: "Two footballers holding balls among glowing bubbles",
      platforms: ["Mobile", "PC", "Console"],
      genre: "Football",
      accent: "#3de8ff",
      miniGame: "penalty",
      notes: "3292 Collective Strength squad led by Henry, Maldini & Mbappé.",
      badges: ["Amando4050a", "Div 2 PvP", "CS 3292"],
      screenshots: [
        { src: "img/efootball/ef_3_squad.jpg", caption: "Main Squad — Collective Strength 3292 (Henry 110 • Maldini 109)" },
        { src: "img/efootball/ef_1_profile.jpg", caption: "Profile — Amando4050a • Division 2 PvP • kundachi" },
        { src: "img/efootball/ef_2_players.jpg", caption: "164 Players — Maldini, Henry, Neuer, Messi, Haaland & Mbappé" },
      ],
    },
    {
      name: "EA SPORTS FC Mobile",
      id: "AslamDo4050A",
      image: "img/fcmobile.jpg",
      alt: "A player's boot beside a football on grass",
      platforms: ["Mobile"],
      genre: "Football",
      accent: "#5cff8a",
      miniGame: "penalty",
      notes: "OVR 125 4-2-4 dream squad with Yamal, Ronaldo, Pirlo & Lampard.",
      badges: ["Amando4050a", "OVR 125", "4-2-4"],
      screenshots: [
        { src: "img/fcmobile/fc_1_team.jpg", caption: "My Team — OVR 125 (119.49B Value • 4-2-4 Formation)" },
      ],
    },
    {
      name: "Stumble Guys",
      id: "AslamDo4050A",
      image: "img/stumbleguys.jpg",
      alt: "Colourful cartoon characters racing on an obstacle course",
      platforms: ["Mobile", "PC"],
      genre: "Party Royale",
      accent: "#ff4fd8",
      playUrl: "https://www.stumbleguys.com",
      playLabel: "Play Web",
      notes: "32 crowns, Dynamitron Special skin & Fire Breath Mythic flex.",
      badges: ["Lvl 21", "3,440 Trophies", "32 Crowns"],
      screenshots: [
        { src: "img/stumbleguys/sg_1_profile.jpg", caption: "Profile — AslamDo4050A • Lvl 21 • [MC] OUTPLAY STYLE" },
        { src: "img/stumbleguys/sg_3_skins.jpg", caption: "Skins — Dynamitron (Special) & Rare Collection" },
        { src: "img/stumbleguys/sg_2_victory.jpg", caption: "Victory Animation — Fire Breath (Mythic)" },
        { src: "img/stumbleguys/sg_5_footsteps.jpg", caption: "Footsteps — Equalizer (Legendary)" },
        { src: "img/stumbleguys/sg_4_lobby.jpg", caption: "Main Lobby — 376 Gems • Ready to Queue" },
      ],
    },
    {
      name: "Roblox",
      id: "AslamDo4050A",
      image: "img/roblox.webp",
      alt: "Roblox avatars standing in a crowd beneath the Roblox logo",
      platforms: ["Mobile", "PC", "Console"],
      genre: "Sandbox",
      accent: "#ff3b5c",
      playUrl: "https://www.roblox.com",
      playLabel: "Play Web",
      notes: "Endless custom mini-games, obbies & squad hangouts.",
      screenshots: [],
    },
    {
      name: "Valorant",
      id: "AslamDo4050A",
      image: "img/valorant1.jpg",
      alt: "Agents posing with weapons beside the Valorant logo",
      platforms: ["PC"],
      genre: "Tactical FPS",
      accent: "#ff4655",
      miniGame: "aim",
      notes: "Sharp aim, crisp callouts & high-stakes tactical rounds.",
      screenshots: [],
    },
    {
      name: "Fortnite",
      id: "AslamDo4050A",
      image: "img/fortnite.jpg",
      alt: "Fortnite characters leaping around the game logo",
      platforms: ["PC", "Console", "Mobile"],
      genre: "Battle Royale",
      accent: "#7289ff",
      playUrl: "https://www.xbox.com/play",
      playLabel: "Cloud Play",
      notes: "Zero Build, creative maps & Victory Royales via cloud or PC.",
      screenshots: [],
    },
    {
      name: "Subway Surfers",
      id: "AslamDo4050A",
      image: "img/subway.jpg",
      alt: "Characters on a rooftop looking over a city at sunset",
      platforms: ["Mobile"],
      genre: "Endless Runner",
      accent: "#ffd93d",
      playUrl: "https://poki.com/en/g/subway-surfers",
      playLabel: "Play Web",
      notes: "Classic high-speed track dodging whenever I want a chill run.",
      screenshots: [],
    },
  ],
};
