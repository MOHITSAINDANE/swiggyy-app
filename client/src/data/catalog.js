const makeMenu = (rid, arr) => arr.map((x, i) => ({
  id: `${rid}_${i}`,
  name: x[0],
  price: x[1],
  veg: !!x[2],
  mrp: x[3] || Math.round(x[1] * 1.2),
  is99: !!x[4],
  rating: x[5] || 4.1,
  ratingCount: x[6] || '240+',
  calories: x[7] || 380,
  protein: x[8] || 14,
  desc: x[9] || 'Freshly prepared to order with signature house spices.',
  cat: x[10] || 'Mains',
  visual: x[11] || 'biryani',
}));

const R = (opts) => ({ ...opts, menu: makeMenu(opts.id, opts.menu) });

export const restaurants = [
  R({
    id: 'r1', name: 'Spice Route Biryani', cuisines: ['Biryani', 'North Indian'],
    rating: 4.5, reviewCount: '3.2K+', eta: 28, etaRange: '25-30 mins', forTwo: 400, veg: false,
    offer: '50% OFF up to ₹100', dealTop: '50% OFF', dealSub: 'UPTO ₹100', discountPct: 50, maxDisc: 100,
    isAd: false, isBolt: false, isParty: true, isTrain: true, isEatRight: false, emoji: '🍛', visual: 'biryani', color: '#F59E0B',
    menu: [
      ['Chicken Dum Biryani', 249, 0, 299, 0, 4.6, '1.8K+', 620, 32, 'Slow-cooked basmati rice layered with saffron marinated chicken.', 'Biryani', 'biryani'],
      ['Paneer Biryani', 219, 1, 259, 0, 4.4, '640+', 540, 18, 'Smoky grilled paneer cubes folded into aromatic masala rice.', 'Biryani', 'biryani'],
      ['Mutton Biryani', 329, 0, 399, 0, 4.7, '910+', 710, 38, 'Tender bone-in mutton sealed in dum with caramelized onions.', 'Biryani', 'biryani'],
      ['Raita', 49, 1, 69, 1, 4.3, '1.1K+', 110, 5, 'Cool roasted cumin yogurt dip with crisp cucumber.', 'Sides', 'raita'],
      ['Gulab Jamun', 69, 1, 89, 1, 4.5, '880+', 280, 4, 'Warm khoya dumplings soaked in cardamom rose syrup.', 'Desserts', 'dessert'],
    ],
  }),
  R({
    id: 'r2', name: 'Napoli Slice', cuisines: ['Pizza', 'Italian'],
    rating: 4.3, reviewCount: '4.8K+', eta: 22, etaRange: '20-25 mins', forTwo: 500, veg: false,
    offer: 'Items starting at ₹29* · Free delivery', dealTop: '60% OFF', dealSub: 'UPTO ₹120', discountPct: 60, maxDisc: 120,
    isAd: true, isBolt: true, isParty: true, isTrain: true, isEatRight: false, emoji: '🍕', visual: 'pizza', color: '#EF4444',
    menu: [
      ['Margherita', 199, 1, 249, 0, 4.4, '2.1K+', 490, 19, 'San Marzano tomato sauce, fresh basil, and mozzarella.', 'Pizza', 'pizza'],
      ['Pepperoni Feast', 329, 0, 389, 0, 4.5, '980+', 680, 29, 'Crisp stone-baked crust topped with double pepperoni.', 'Pizza', 'pizza'],
      ['Farmhouse', 279, 1, 329, 0, 4.3, '1.2K+', 540, 21, 'Loaded with bell peppers, mushrooms, corn, and olives.', 'Pizza', 'pizza'],
      ['Garlic Bread', 99, 1, 139, 1, 4.2, '1.5K+', 310, 9, 'Buttery baked sticks brushed with roasted garlic herbs.', 'Sides', 'bread'],
      ['Cheesy Dip Cup', 29, 1, 49, 1, 4.6, '3.0K+', 140, 3, 'Velvety jalapeno cheddar dipping sauce.', 'Sides', 'bread'],
    ],
  }),
  R({
    id: 'r3', name: 'Burger Barn', cuisines: ['Burgers', 'Fast Food'],
    rating: 4.1, reviewCount: '2.1K+', eta: 15, etaRange: '12-15 mins', forTwo: 300, veg: false,
    offer: '₹75 OFF above ₹399', dealTop: 'FLAT ₹75', dealSub: 'ABOVE ₹399', discountPct: 25, maxDisc: 75,
    isAd: false, isBolt: true, isParty: true, isTrain: false, isEatRight: false, emoji: '🍔', visual: 'burger', color: '#F97316',
    menu: [
      ['Classic Veg Burger', 119, 1, 159, 0, 4.1, '940+', 410, 12, 'Crispy herb-potato patty, lettuce, and house mayo.', 'Burgers', 'burger'],
      ['Smoky Chicken Burger', 169, 0, 219, 0, 4.4, '1.4K+', 490, 28, 'Char-grilled chicken fillet with smoky chipotle glaze.', 'Burgers', 'burger'],
      ['Cheese Fries', 99, 1, 139, 1, 4.2, '1.9K+', 360, 8, 'Golden shoestring fries drizzled with warm cheddar.', 'Sides', 'fries'],
      ['Choco Shake', 129, 1, 169, 0, 4.3, '620+', 340, 7, 'Thick Belgian chocolate milkshake.', 'Drinks', 'shake'],
    ],
  }),
  R({
    id: 'r4', name: 'Dragon Wok', cuisines: ['Chinese', 'Asian'],
    rating: 4.2, reviewCount: '1.9K+', eta: 30, etaRange: '25-30 mins', forTwo: 350, veg: false,
    offer: '20% OFF up to ₹60', dealTop: '20% OFF', dealSub: 'UPTO ₹60', discountPct: 20, maxDisc: 60,
    isAd: false, isBolt: false, isParty: true, isTrain: true, isEatRight: false, emoji: '🥡', visual: 'noodles', color: '#DC2626',
    menu: [
      ['Hakka Noodles', 159, 1, 199, 0, 4.3, '850+', 450, 11, 'Wok-tossed noodles with crisp cabbage, carrot, and soy.', 'Noodles', 'noodles'],
      ['Chicken Fried Rice', 189, 0, 229, 0, 4.2, '710+', 510, 22, 'Fragrant jasmine rice tossed over high flame with chicken.', 'Rice', 'noodles'],
      ['Veg Manchurian', 149, 1, 189, 0, 4.1, '560+', 390, 9, 'Crispy vegetable dumplings in tangy ginger-garlic gravy.', 'Starters', 'noodles'],
      ['Spring Rolls', 119, 1, 149, 0, 4.0, '440+', 320, 6, 'Golden crunchy rolls served with sweet chili dip.', 'Starters', 'roll'],
    ],
  }),
  R({
    id: 'r5', name: 'Dosa Junction', cuisines: ['South Indian'],
    rating: 4.6, reviewCount: '5.4K+', eta: 15, etaRange: '12-15 mins', forTwo: 250, veg: true,
    offer: 'Buy 1 Get 1 on combos', dealTop: 'BOGO', dealSub: 'ON COMBOS', discountPct: 50, maxDisc: 100,
    isAd: false, isBolt: true, isParty: false, isTrain: true, isEatRight: true, emoji: '🥞', visual: 'dosa', color: '#EAB308',
    menu: [
      ['Masala Dosa', 99, 1, 139, 1, 4.7, '3.1K+', 290, 8, 'Crisp fermented crepe stuffed with spiced potato masala.', 'Dosas', 'dosa'],
      ['Mysore Masala Dosa', 119, 1, 149, 0, 4.6, '1.6K+', 320, 9, 'Red garlic chutney smear inside a golden butter dosa.', 'Dosas', 'dosa'],
      ['Idli Sambar', 79, 1, 109, 1, 4.5, '2.2K+', 210, 7, 'Steamed fluffy rice cakes with piping hot lentil sambar.', 'Combos', 'dosa'],
      ['Filter Coffee', 49, 1, 69, 1, 4.8, '1.9K+', 85, 3, 'Traditional frothy South Indian degree decoction coffee.', 'Drinks', 'coffee'],
    ],
  }),
  R({
    id: 'r6', name: 'Green Bowl', cuisines: ['Healthy', 'Salads'],
    rating: 4.4, reviewCount: '1.3K+', eta: 14, etaRange: '12-15 mins', forTwo: 380, veg: true,
    offer: '10% OFF · High Protein', dealTop: '₹100 OFF', dealSub: 'ABOVE ₹299', discountPct: 30, maxDisc: 100,
    isAd: false, isBolt: true, isParty: false, isTrain: false, isEatRight: true, emoji: '🥗', visual: 'salad', color: '#16A34A',
    menu: [
      ['Quinoa Power Bowl', 229, 1, 279, 0, 4.6, '720+', 340, 18, 'Tri-color quinoa, roasted chickpeas, avocado, and tahini.', 'Bowls', 'salad'],
      ['Greek Salad', 179, 1, 219, 0, 4.3, '510+', 220, 9, 'Crisp cucumber, feta, olives, and oregano vinaigrette.', 'Salads', 'salad'],
      ['Fruit Smoothie', 149, 1, 189, 0, 4.5, '690+', 195, 11, 'Greek yogurt blended with mango, berries, and chia.', 'Drinks', 'shake'],
      ['Sprouts Chaat Cup', 89, 1, 119, 1, 4.4, '430+', 165, 12, 'Protein-packed moong sprouts tossed in lime and mint.', 'Snacks', 'salad'],
    ],
  }),
  R({
    id: 'r7', name: 'Sweet Tooth', cuisines: ['Desserts', 'Cakes'],
    rating: 4.2, reviewCount: '2.7K+', eta: 32, etaRange: '28-35 mins', forTwo: 300, veg: true,
    offer: '₹50 OFF on cakes', dealTop: '₹50 OFF', dealSub: 'ABOVE ₹199', discountPct: 25, maxDisc: 50,
    isAd: false, isBolt: false, isParty: true, isTrain: false, isEatRight: false, emoji: '🍰', visual: 'dessert', color: '#EC4899',
    menu: [
      ['Choco Lava Cake', 109, 1, 149, 0, 4.6, '2.0K+', 360, 5, 'Warm dark chocolate cake with molten fudge center.', 'Cakes', 'dessert'],
      ['Red Velvet Slice', 129, 1, 169, 0, 4.4, '890+', 390, 6, 'Silky cocoa sponge layered with cream cheese frosting.', 'Cakes', 'dessert'],
      ['Brownie Sundae', 149, 1, 199, 0, 4.5, '1.1K+', 440, 7, 'Warm walnut brownie topped with vanilla scoop & hot fudge.', 'Sundaes', 'icecream'],
      ['Rasmalai', 99, 1, 129, 1, 4.3, '770+', 250, 8, 'Soft cottage cheese discs steeped in saffron pistachio milk.', 'Indian Sweets', 'dessert'],
    ],
  }),
  R({
    id: 'r8', name: 'Roll Station', cuisines: ['Rolls', 'North Indian'],
    rating: 4.0, reviewCount: '1.6K+', eta: 15, etaRange: '12-15 mins', forTwo: 220, veg: false,
    offer: 'Free drink above ₹249', dealTop: '40% OFF', dealSub: 'UPTO ₹80', discountPct: 40, maxDisc: 80,
    isAd: false, isBolt: true, isParty: true, isTrain: true, isEatRight: false, emoji: '🌯', visual: 'roll', color: '#8B5CF6',
    menu: [
      ['Paneer Tikka Roll', 129, 1, 169, 0, 4.2, '630+', 380, 16, 'Charred paneer tikka wrapped in flaky lachha paratha.', 'Rolls', 'roll'],
      ['Chicken Kathi Roll', 149, 0, 199, 0, 4.3, '1.1K+', 420, 24, 'Juicy spiced chicken strips with mint chutney and onion.', 'Rolls', 'roll'],
      ['Classic Chicken Shawarma', 99, 0, 199, 1, 3.9, '393', 390, 21, 'Slow-roasted shredded chicken with toum garlic cream.', 'Rolls', 'roll'],
      ['Veg Seekh Roll', 99, 1, 149, 1, 4.1, '510+', 340, 11, 'Smoky grilled veg seekh with crunchy slaw.', 'Rolls', 'roll'],
    ],
  }),
  R({
    id: 'r9', name: 'Tadka Treats', cuisines: ['North Indian', 'Thali'],
    rating: 4.1, reviewCount: '1.4K+', eta: 35, etaRange: '35-40 mins', forTwo: 360, veg: true,
    offer: '80% OFF up to ₹160', dealTop: '80% OFF', dealSub: 'UPTO ₹160', discountPct: 80, maxDisc: 160,
    isAd: true, isBolt: false, isParty: true, isTrain: true, isEatRight: false, emoji: '🍲', visual: 'thali', color: '#D97706',
    menu: [
      ['Aloo Paratha (Boondi Raita)', 79, 1, 179, 1, 4.1, '75', 380, 10, 'Tandoor-baked whole wheat stuffed paratha with boondi raita.', 'Parathas', 'paratha'],
      ['Dal Tadka & Jeera Rice', 149, 1, 219, 0, 4.3, '520+', 460, 14, 'Yellow lentils tempered with ghee, cumin, and garlic.', 'Combos', 'thali'],
      ['Paneer Butter Masala', 219, 1, 289, 0, 4.4, '890+', 520, 17, 'Cottage cheese simmered in velvety tomato cashew gravy.', 'Mains', 'thali'],
      ['Butter Naan (2 pcs)', 79, 1, 99, 1, 4.2, '640+', 260, 7, 'Soft tandoori flatbread brushed with melted butter.', 'Breads', 'paratha'],
    ],
  }),
  R({
    id: 'r10', name: 'Natural Ice Cream', cuisines: ['Ice Cream', 'Desserts'],
    rating: 4.7, reviewCount: '6.2K+', eta: 20, etaRange: '20-25 mins', forTwo: 280, veg: true,
    offer: '40% OFF up to ₹80', dealTop: '40% OFF', dealSub: 'UPTO ₹80', discountPct: 40, maxDisc: 80,
    isAd: false, isBolt: true, isParty: true, isTrain: false, isEatRight: false, emoji: '🍨', visual: 'icecream', color: '#06B6D4',
    menu: [
      ['Tender Coconut Tub', 99, 1, 135, 1, 4.8, '2.4K+', 210, 4, 'Real malai coconut pulp churned with fresh milk.', 'Scoops', 'icecream'],
      ['Sitaphal Cream Cup', 119, 1, 159, 0, 4.7, '1.5K+', 230, 5, 'Seasonal custard apple artisan ice cream.', 'Scoops', 'icecream'],
      ['Roasted Almond Scoop', 95, 1, 129, 1, 4.6, '980+', 260, 6, 'Caramelized almond crunch in velvety dairy cream.', 'Scoops', 'icecream'],
      ['Belgian Choco Cone', 89, 1, 119, 1, 4.5, '1.1K+', 290, 5, 'Rich dark cocoa scoop in a crisp waffle cone.', 'Cones', 'icecream'],
    ],
  }),
  R({
    id: 'r11', name: 'De Thali', cuisines: ['North Indian', 'Thali'],
    rating: 4.4, reviewCount: '2.8K+', eta: 35, etaRange: '35-45 mins', forTwo: 340, veg: true,
    offer: '80% OFF up to ₹160', dealTop: '80% OFF', dealSub: 'UPTO ₹160', discountPct: 80, maxDisc: 160,
    isAd: true, isBolt: false, isParty: true, isTrain: true, isEatRight: true, emoji: '🍽️', visual: 'thali', color: '#EA580C',
    menu: [
      ['Royal Veg Thali', 199, 1, 349, 0, 4.5, '1.3K+', 680, 22, '2 sabzi, dal makhani, jeera rice, 3 rotis, gulab jamun & papad.', 'Thalis', 'thali'],
      ['Mini Homestyle Thali', 99, 1, 179, 1, 4.3, '1.9K+', 490, 16, 'Seasonal sabzi, tadka dal, steamed rice, 2 chapatis & salad.', 'Thalis', 'thali'],
      ['Rajma Chawal Bowl', 99, 1, 159, 1, 4.4, '870+', 410, 14, 'Comforting slow-simmered Punjabi red kidney beans with rice.', 'Bowls', 'thali'],
      ['Sweet Lassi', 59, 1, 89, 1, 4.6, '710+', 180, 6, 'Thick churned yogurt drink topped with crushed pistachios.', 'Drinks', 'shake'],
    ],
  }),
  R({
    id: 'r12', name: 'Chirag Biryani', cuisines: ['Biryani', 'North Indian'],
    rating: 3.9, reviewCount: '2.9K+', eta: 24, etaRange: '20-25 mins', forTwo: 240, veg: false,
    offer: 'Meals at ₹89 + Free Delivery', dealTop: '80% OFF', dealSub: 'UPTO ₹160', discountPct: 80, maxDisc: 160,
    isAd: false, isBolt: true, isParty: true, isTrain: true, isEatRight: false, emoji: '🍛', visual: 'biryani', color: '#B45309',
    menu: [
      ['Veg Biryani', 89, 1, 101, 1, 3.9, '2.9K+', 420, 11, 'Aromatic long-grain rice cooked with garden veggies & spices.', 'Biryani', 'biryani'],
      ['Egg Dum Biryani', 99, 0, 149, 1, 4.0, '1.2K+', 490, 19, 'Two spiced masala eggs nestled in Hyderabadi saffron rice.', 'Biryani', 'biryani'],
      ['Chicken Mini Biryani', 99, 0, 169, 1, 4.1, '1.8K+', 520, 26, 'Budget-friendly single serve chicken dum biryani with salan.', 'Biryani', 'biryani'],
      ['Family Biryani Bucket', 499, 0, 699, 0, 4.3, '540+', 1850, 78, 'Serves 4 with extra salan, raita, and 4 gulab jamuns.', 'Party Packs', 'biryani'],
    ],
  }),
];

export const martCategories = [
  { id: 'all', label: 'All', emoji: '🛒' },
  { id: 'produce', label: 'Fresh Veggies', emoji: '🥦' },
  { id: 'dairy', label: 'Dairy & Bread', emoji: '🥛' },
  { id: 'snacks', label: 'Snacks & Drinks', emoji: '🍿' },
  { id: 'essentials', label: 'Daily Needs', emoji: '🍚' },
];

export const martItems = [
  { id: 'm1', name: 'Fresh Broccoli (250g)', price: 49, mrp: 75, unit: '250 g', cat: 'produce', veg: true, rating: 4.5, eta: 11, visual: 'veggies' },
  { id: 'm2', name: 'Hybrid Tomatoes (500g)', price: 24, mrp: 38, unit: '500 g', cat: 'produce', veg: true, rating: 4.4, eta: 11, visual: 'tomato' },
  { id: 'm3', name: 'Hass Avocado (1 pc)', price: 99, mrp: 149, unit: '1 pc', cat: 'produce', veg: true, rating: 4.6, eta: 11, visual: 'avocado' },
  { id: 'm4', name: 'Baby Spinach Pack', price: 32, mrp: 45, unit: '100 g', cat: 'produce', veg: true, rating: 4.3, eta: 11, visual: 'spinach' },
  { id: 'm5', name: 'Farm Fresh Full Cream Milk', price: 34, mrp: 36, unit: '500 ml', cat: 'dairy', veg: true, rating: 4.8, eta: 11, visual: 'milk' },
  { id: 'm6', name: 'Sourdough Loaf', price: 89, mrp: 120, unit: '400 g', cat: 'dairy', veg: true, rating: 4.6, eta: 11, visual: 'bread' },
  { id: 'm7', name: 'Greek Yogurt Natural', price: 65, mrp: 85, unit: '200 g', cat: 'dairy', veg: true, rating: 4.7, eta: 11, visual: 'yogurt' },
  { id: 'm8', name: 'Artisan Salted Butter', price: 58, mrp: 65, unit: '100 g', cat: 'dairy', veg: true, rating: 4.5, eta: 11, visual: 'butter' },
  { id: 'm9', name: 'Kettle Sea Salt Chips', price: 35, mrp: 50, unit: '90 g', cat: 'snacks', veg: true, rating: 4.4, eta: 11, visual: 'fries' },
  { id: 'm10', name: 'Cold Brew Coffee Can', price: 79, mrp: 110, unit: '250 ml', cat: 'snacks', veg: true, rating: 4.5, eta: 11, visual: 'coffee' },
  { id: 'm11', name: 'Sparkling Berry Soda', price: 45, mrp: 60, unit: '330 ml', cat: 'snacks', veg: true, rating: 4.2, eta: 11, visual: 'shake' },
  { id: 'm12', name: 'Roasted Makhana Masala', price: 89, mrp: 125, unit: '70 g', cat: 'snacks', veg: true, rating: 4.6, eta: 11, visual: 'snacks' },
  { id: 'm13', name: 'Basmati Rice Royal (1kg)', price: 119, mrp: 165, unit: '1 kg', cat: 'essentials', veg: true, rating: 4.7, eta: 11, visual: 'rice' },
  { id: 'm14', name: 'Cold Pressed Olive Oil', price: 349, mrp: 450, unit: '500 ml', cat: 'essentials', veg: true, rating: 4.6, eta: 11, visual: 'oil' },
  { id: 'm15', name: 'Organic Honey Jar', price: 179, mrp: 240, unit: '250 g', cat: 'essentials', veg: true, rating: 4.5, eta: 11, visual: 'honey' },
  { id: 'm16', name: 'Instant Masala Noodles (4pk)', price: 56, mrp: 68, unit: '280 g', cat: 'essentials', veg: true, rating: 4.8, eta: 11, visual: 'noodles' },
];

export const dineoutVenues = [
  { id: 'd1', name: 'The Terrace Bistro', cuisine: 'Continental · Italian', area: 'College Road', distance: '1.8 km', rating: 4.6, costForTwo: 1200, offer: 'Flat 30% OFF on total bill', extra: '+ 10% bank cashback', slots: ['12:30 PM', '1:30 PM', '7:00 PM', '8:00 PM', '9:00 PM'], visual: 'pizza', color: '#7C3AED', veg: false },
  { id: 'd2', name: 'Saffron Courtyard', cuisine: 'North Indian · Mughlai', area: 'Gangapur Road', distance: '2.4 km', rating: 4.5, costForTwo: 1000, offer: 'Flat 25% OFF + Free Mocktail', extra: 'Pre-book required', slots: ['1:00 PM', '2:00 PM', '7:30 PM', '8:30 PM', '9:30 PM'], visual: 'thali', color: '#D97706', veg: false },
  { id: 'd3', name: 'Greenhouse Cafe', cuisine: 'Healthy · Bakery · Coffee', area: 'Panchavati', distance: '1.1 km', rating: 4.7, costForTwo: 700, offer: 'Flat 20% OFF on food & drinks', extra: 'Pure Veg · Pet friendly', slots: ['11:00 AM', '12:00 PM', '4:30 PM', '6:30 PM', '8:00 PM'], visual: 'salad', color: '#059669', veg: true },
  { id: 'd4', name: 'Koi Asian Lounge', cuisine: 'Japanese · Dimsum · Thai', area: 'Indira Nagar', distance: '3.2 km', rating: 4.4, costForTwo: 1600, offer: 'Flat 35% OFF Dinner Buffet', extra: 'Live sushi bar', slots: ['12:30 PM', '7:00 PM', '8:15 PM', '9:30 PM'], visual: 'noodles', color: '#DC2626', veg: false },
  { id: 'd5', name: 'Udupi Heritage', cuisine: 'South Indian · Coastal', area: 'MG Road', distance: '0.9 km', rating: 4.6, costForTwo: 500, offer: 'Flat 15% OFF on bill', extra: 'Pure Veg · Family seating', slots: ['9:00 AM', '12:00 PM', '1:30 PM', '7:00 PM', '8:30 PM'], visual: 'dosa', color: '#CA8A04', veg: true },
  { id: 'd6', name: 'Cocoa & Crumb', cuisine: 'Desserts · Artisanal Gelato', area: 'College Road', distance: '1.6 km', rating: 4.8, costForTwo: 600, offer: 'Buy 1 Get 1 Desserts', extra: 'Valid till 10 PM', slots: ['3:00 PM', '5:00 PM', '7:00 PM', '8:30 PM', '10:00 PM'], visual: 'icecream', color: '#EC4899', veg: true },
];

export const trainStations = [
  { code: 'NK', name: 'Nashik Road', city: 'Nashik', etaMinutes: 25, platformNote: 'Delivering to PF 1-4' },
  { code: 'CSMT', name: 'Mumbai CSMT', city: 'Mumbai', etaMinutes: 30, platformNote: 'Delivering to PF 1-18' },
  { code: 'PUNE', name: 'Pune Junction', city: 'Pune', etaMinutes: 25, platformNote: 'Delivering to PF 1-6' },
  { code: 'DHI', name: 'Dhule Junction', city: 'Dhule', etaMinutes: 20, platformNote: 'Delivering to PF 1-2' },
  { code: 'TNA', name: 'Thane Station', city: 'Thane', etaMinutes: 22, platformNote: 'Delivering to PF 1-10' },
  { code: 'ST', name: 'Surat Junction', city: 'Surat', etaMinutes: 24, platformNote: 'Delivering to PF 1-4' },
];

export const popularAreas = [
  { label: 'Panchavati, Nashik', detail: 'Near K.K. Wagh College, Matrudarshan Colony', pincode: '422003' },
  { label: 'College Road, Nashik', detail: 'Opposite BYK College, Kulkarni Baug', pincode: '422005' },
  { label: 'Gangapur Road, Nashik', detail: 'Near Anandwalli, Jehan Circle', pincode: '422013' },
  { label: 'Dhule City Center', detail: 'Agra Road, Near Deopur Bridge', pincode: '424001' },
  { label: 'Koregaon Park, Pune', detail: 'Lane 6, North Main Road', pincode: '411001' },
  { label: 'Bandra West, Mumbai', detail: 'Pali Hill, Near Carter Road', pincode: '400050' },
];

export const coupons = {
  WELCOME50: { pct: 50, max: 100, min: 149, desc: '50% off up to ₹100 on orders ₹149+' },
  FLAT75: { flat: 75, min: 399, desc: 'Flat ₹75 off on orders ₹399+' },
  BITE20: { pct: 20, max: 60, min: 199, desc: '20% off up to ₹60 on orders ₹199+' },
  PARTY150: { flat: 150, min: 599, desc: 'Flat ₹150 off party orders ₹599+' },
  BOLT40: { pct: 40, max: 80, min: 129, desc: '40% off up to ₹80 on fast delivery ₹129+' },
};

export const couponList = Object.entries(coupons).map(([code, val]) => ({ code, ...val }));

export const promos = [
  { id: 'p1', brand: 'Napoli Slice', title: 'Items starting at ₹29*', subtitle: 'Relish flavourful delights', cta: 'ORDER NOW', rid: 'r2', bg: 'linear-gradient(135deg, #EFF6FF 0%, #DBEAFE 100%)', accent: '#1D4ED8', darkText: true, visual: 'pizza', tag: 'T&C apply' },
  { id: 'p2', brand: '99 Store Fiesta', title: 'Full Meals at ₹99*', subtitle: 'Zero delivery fee on every bowl', cta: 'EXPLORE', route: '/99store', bg: 'linear-gradient(135deg, #F5F3FF 0%, #DDD6FE 100%)', accent: '#6D28D9', darkText: true, visual: 'thali', tag: 'Free Delivery' },
  { id: 'p3', brand: 'Bolt Express', title: 'Hot Food in 15 Mins', subtitle: 'Curated quick bites near you', cta: 'TRY BOLT', route: '/bolt', bg: 'linear-gradient(135deg, #FEF3C7 0%, #FDE68A 100%)', accent: '#B45309', darkText: true, visual: 'burger', tag: 'Lightning Fast' },
];

export const mindCategories = [
  { id: 'Biryani', label: 'Biryani', visual: 'biryani' },
  { id: 'Pizza', label: 'Pizza', visual: 'pizza' },
  { id: 'Burgers', label: 'Burgers', visual: 'burger' },
  { id: 'South Indian', label: 'Dosa', visual: 'dosa' },
  { id: 'Chinese', label: 'Chinese', visual: 'noodles' },
  { id: 'Rolls', label: 'Rolls', visual: 'roll' },
  { id: 'Healthy', label: 'Healthy', visual: 'salad' },
  { id: 'Desserts', label: 'Desserts', visual: 'dessert' },
  { id: 'Ice Cream', label: 'Ice Cream', visual: 'icecream' },
  { id: 'Thali', label: 'Thali', visual: 'thali' },
];

export const restaurantSummaries = restaurants.map(({ menu, ...r }) => ({
  ...r,
  vegCount: menu.filter(m => m.veg).length,
  menuText: menu.map(m => m.name).join(' ').toLowerCase(),
}));

export const get99Items = () => {
  const out = [];
  for (const r of restaurants) {
    for (const m of r.menu) {
      if (m.is99) out.push({ ...m, rid: r.id, rname: r.name, eta: r.eta, etaRange: r.etaRange });
    }
  }
  return out.sort((a, b) => a.price - b.price);
};

export const getEatRightItems = () => {
  const out = [];
  for (const r of restaurants) {
    for (const m of r.menu) {
      if (r.isEatRight || m.calories <= 360 || m.protein >= 18) {
        out.push({ ...m, rid: r.id, rname: r.name, eta: r.eta });
      }
    }
  }
  return out.sort((a, b) => b.protein - a.protein);
};

export const initialHomeData = {
  flashDeal: { headline: 'GET', highlight: '80% OFF', sub: 'On top restaurants near you', durationSec: 19 * 60 + 19 },
  promos,
  mindCategories,
  dealRestaurants: restaurantSummaries.filter(r => r.discountPct >= 25),
  ninetyNinePreview: get99Items().slice(0, 8),
  freeCash: 30,
  martEta: 11,
  coupons: couponList,
};

export function computeLocalQuote(cart, coupon = '', tip = 0, useFreeCash = false, availableFreeCash = 30) {
  const entries = Object.entries(cart?.items || {});
  if (!entries.length) return null;
  let sub = 0;
  let mrpTotal = 0;
  let all99 = true;
  const lines = [];
  for (const [id, it] of entries) {
    const q = Math.max(1, Math.floor(+it.q || 1));
    sub += it.p * q;
    mrpTotal += (it.mrp || it.p) * q;
    if (!it.is99) all99 = false;
    lines.push({ id, name: it.n, price: it.p, mrp: it.mrp || it.p, qty: q, veg: !!it.veg, is99: !!it.is99, visual: it.visual || 'biryani' });
  }
  const vertical = cart.vertical || 'food';
  const isFreeDel = vertical === 'mart' ? sub >= 99 : (all99 || sub >= 199);
  const del = isFreeDel ? 0 : (vertical === 'mart' ? 20 : 35);
  const plat = vertical === 'mart' ? 4 : 5;
  const gst = Math.round(sub * 0.05);

  let disc = 0;
  let msg = '';
  const code = String(coupon || '').trim().toUpperCase();
  const c = coupons[code];
  if (code && !c) msg = 'That coupon code is not valid';
  else if (c) {
    if (sub < c.min) msg = `Add ₹${c.min - sub} more to use ${code}`;
    else disc = c.pct ? Math.min(Math.round((sub * c.pct) / 100), c.max) : c.flat;
  }

  let freeCashUsed = 0;
  let freeCashMsg = '';
  if (useFreeCash) {
    if (sub < 99) freeCashMsg = `Add ₹${99 - sub} more to unlock Free Cash`;
    else if (availableFreeCash > 0) freeCashUsed = Math.min(availableFreeCash, Math.max(0, sub - disc));
  }

  const parsedTip = [0, 20, 30, 50].includes(+tip) ? +tip : 0;
  const total = Math.max(0, sub + del + plat + gst - disc - freeCashUsed + parsedTip);
  const savings = Math.max(0, mrpTotal - sub) + disc + freeCashUsed + (del === 0 ? 35 : 0);

  return {
    rid: cart.rid,
    rname: cart.rname || (vertical === 'mart' ? 'BiteMart Express' : 'Swiggyy'),
    vertical,
    all99,
    lines,
    sub,
    del,
    plat,
    gst,
    disc,
    coupon: disc > 0 ? code : '',
    freeCashUsed,
    freeCashMsg,
    tip: parsedTip,
    msg,
    savings,
    total,
  };
}
