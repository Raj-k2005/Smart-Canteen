export type Category = "veg" | "non-veg" | "snacks" | "drinks" | "fast-food";

export interface FoodItem {
  id: string;
  name: string;
  description: string;
  price: number;
  rating: number;
  image: string;
  category: Category;
  available: boolean;
  prepTime: number;
  popular?: boolean;
  tag?: string;
}

const img = (q: string) =>
  `https://images.unsplash.com/${q}?auto=format&fit=crop&w=800&q=80`;

export const foodItems: FoodItem[] = [
  { id: "1", name: "Paneer Tikka Wrap", description: "Smoky paneer, mint chutney, fresh veggies in a soft wrap", price: 120, rating: 4.7, image: img("photo-1565299624946-b28f40a0ae38"), category: "veg", available: true, prepTime: 8, popular: true, tag: "Bestseller" },
  { id: "2", name: "Classic Margherita", description: "Wood-fired pizza with fresh mozzarella & basil", price: 180, rating: 4.8, image: img("photo-1604382354936-07c5d9983bd3"), category: "fast-food", available: true, prepTime: 12, popular: true },
  { id: "3", name: "Chicken Biryani", description: "Aromatic basmati with tender chicken & spices", price: 220, rating: 4.9, image: img("photo-1563379091339-03b21ab4a4f8"), category: "non-veg", available: true, prepTime: 15, popular: true, tag: "Chef's Pick" },
  { id: "4", name: "Masala Chai", description: "Hand-crushed spices, milk, jaggery", price: 25, rating: 4.6, image: img("photo-1571934811356-5cc061b6821f"), category: "drinks", available: true, prepTime: 4 },
  { id: "5", name: "Veggie Burger", description: "Crispy patty, melted cheese, signature sauce", price: 110, rating: 4.5, image: img("photo-1571091718767-18b5b1457add"), category: "fast-food", available: true, prepTime: 9 },
  { id: "6", name: "Samosa Plate", description: "Crispy samosas with tangy chutneys", price: 40, rating: 4.4, image: img("photo-1601050690597-df0568f70950"), category: "snacks", available: true, prepTime: 5 },
  { id: "7", name: "Cold Coffee", description: "Iced coffee blended with vanilla & chocolate", price: 80, rating: 4.7, image: img("photo-1461023058943-07fcbe16d735"), category: "drinks", available: true, prepTime: 6, popular: true },
  { id: "8", name: "Chicken Wings", description: "Crispy fried wings tossed in hot sauce", price: 180, rating: 4.6, image: img("photo-1567620832903-9fc6debc209f"), category: "non-veg", available: false, prepTime: 14 },
  { id: "9", name: "Veg Sandwich", description: "Grilled multigrain with veggies & cheese", price: 70, rating: 4.3, image: img("photo-1528735602780-2552fd46c7af"), category: "veg", available: true, prepTime: 6 },
  { id: "10", name: "French Fries", description: "Golden crispy fries with peri-peri seasoning", price: 90, rating: 4.5, image: img("photo-1573080496219-bb080dd4f877"), category: "snacks", available: true, prepTime: 7 },
  { id: "11", name: "Mango Lassi", description: "Creamy yogurt drink with fresh mango", price: 60, rating: 4.8, image: img("photo-1571805341302-f857931adef3"), category: "drinks", available: true, prepTime: 3 },
  { id: "12", name: "Pasta Alfredo", description: "Creamy white sauce pasta with herbs", price: 160, rating: 4.6, image: img("photo-1621996346565-e3dbc646d9a9"), category: "fast-food", available: true, prepTime: 11 },
];

export const testimonials = [
  { name: "Aarav Sharma", role: "Engineering Student", text: "I save 20 minutes every lunch. The token system is genius!", avatar: "AS" },
  { name: "Priya Patel", role: "MBA Student", text: "Pre-ordering breakfast is a daily ritual now. So smooth.", avatar: "PP" },
  { name: "Rohan Mehta", role: "Design Student", text: "Beautiful app, fast pickups. Canteen finally entered 2026.", avatar: "RM" },
];

export const salesData = [
  { day: "Mon", orders: 124, revenue: 14800 },
  { day: "Tue", orders: 142, revenue: 16200 },
  { day: "Wed", orders: 168, revenue: 19400 },
  { day: "Thu", orders: 158, revenue: 17900 },
  { day: "Fri", orders: 210, revenue: 24600 },
  { day: "Sat", orders: 92, revenue: 10800 },
  { day: "Sun", orders: 78, revenue: 9100 },
];

export const categoryData = [
  { name: "Veg", value: 32 },
  { name: "Non-Veg", value: 24 },
  { name: "Snacks", value: 18 },
  { name: "Drinks", value: 16 },
  { name: "Fast Food", value: 28 },
];

export interface AdminOrder {
  id: string;
  token: string;
  customer: string;
  items: number;
  total: number;
  status: "pending" | "preparing" | "ready" | "completed";
  time: string;
}

export const adminOrders: AdminOrder[] = [
  { id: "ORD-1042", token: "T-21", customer: "Aarav Sharma", items: 3, total: 340, status: "preparing", time: "12:14" },
  { id: "ORD-1041", token: "T-20", customer: "Priya Patel", items: 2, total: 200, status: "ready", time: "12:10" },
  { id: "ORD-1040", token: "T-19", customer: "Rohan Mehta", items: 1, total: 120, status: "pending", time: "12:08" },
  { id: "ORD-1039", token: "T-18", customer: "Sneha Iyer", items: 4, total: 520, status: "completed", time: "11:55" },
  { id: "ORD-1038", token: "T-17", customer: "Kabir Singh", items: 2, total: 180, status: "completed", time: "11:48" },
];
