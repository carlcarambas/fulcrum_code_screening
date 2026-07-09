// Smart Shopping Cart with Product Recommendations
// Implements the requirements from testFile.md:
//   1. Cart structure (id, name, price, category, tags) with per-product quantity
//   2. Core functions: addItem, removeItem, updateQuantity, getTotal,
//      applyDiscounts, getSimilarProducts, getBundleSuggestions
//   3. Discount rules (bulk 15%, bundle 5%, cart 10%) with best stacking
//   4. Edge cases: empty cart, duplicates, invalid quantities, missing tags/category
//   5. Simple text UI (renderCart) + test cases at the bottom

type Product = {
  id: number;
  name: string;
  price: number;
  category?: string;
  tags?: string[];
};

type CartItem = {
  product: Product;
  quantity: number;
};

type DiscountBreakdown = {
  /** 15% off line items with quantity >= 3 */
  bulkDiscount: number;
  /** 5% off the entire order when the cart spans 3+ categories */
  bundleDiscount: number;
  /** 10% off when the (already discounted) cart total is > $100 */
  cartDiscount: number;
  totalDiscount: number;
};

type CartTotals = {
  subtotal: number;
  discounts: DiscountBreakdown;
  total: number;
};

type SimilarProduct = {
  product: Product;
  matchCount: number;
};

const MAX_SUGGESTIONS = 5;
const BULK_QTY_THRESHOLD = 3;
const BULK_RATE = 0.15;
const BUNDLE_CATEGORY_THRESHOLD = 3;
const BUNDLE_RATE = 0.05;
const CART_TOTAL_THRESHOLD = 100;
const CART_RATE = 0.1;
const MIN_TAG_MATCHES = 2;

class ShoppingCart {
  private items: Map<number, CartItem> = new Map();


  addItem(product: Product, quantity: number): void {
    this.assertValidProduct(product);
    this.assertValidQuantity(quantity);

    const existing = this.items.get(product.id);
    if (existing) {
      existing.quantity += quantity;
    } else {
      this.items.set(product.id, { product, quantity });
    }
  }

  removeItem(productId: number): boolean {
    return this.items.delete(productId);
  }

 
  updateQuantity(productId: number, quantity: number): void {
    const item = this.items.get(productId);
    if (!item) {
      throw new Error(`Cannot update quantity: product ${productId} is not in the cart`);
    }
    if (quantity === 0) {
      this.items.delete(productId);
      return;
    }
    this.assertValidQuantity(quantity);
    item.quantity = quantity;
  }

  getItems(): CartItem[] {
    return Array.from(this.items.values()).map((item) => ({
      product: { ...item.product, tags: [...(item.product.tags ?? [])] },
      quantity: item.quantity,
    }));
  }

  isEmpty(): boolean {
    return this.items.size === 0;
  }

  getSubtotal(): number {
    let subtotal = 0;
    for (const { product, quantity } of this.items.values()) {
      subtotal += product.price * quantity;
    }
    return this.round2(subtotal);
  }

  getTotal(): CartTotals {
    const subtotal = this.getSubtotal();
    const discounts = this.applyDiscounts();
    const total = this.round2(Math.max(0, subtotal - discounts.totalDiscount));
    return { subtotal, discounts, total };
  }


  applyDiscounts(): DiscountBreakdown {
    const none: DiscountBreakdown = {
      bulkDiscount: 0,
      bundleDiscount: 0,
      cartDiscount: 0,
      totalDiscount: 0,
    };
    if (this.isEmpty()) return none;

    const subtotal = this.getSubtotal();

    // Bulk: buy 3+ of the same item -> 15% off those items
    let bulkDiscount = 0;
    for (const { product, quantity } of this.items.values()) {
      if (quantity >= BULK_QTY_THRESHOLD) {
        bulkDiscount += product.price * quantity * BULK_RATE;
      }
    }
    const afterBulk = subtotal - bulkDiscount;

    // Bundle: 3+ distinct categories -> 5% off entire order.
    // Products without a category are ignored for the category count.
    const bundleDiscount =
      this.getCartCategories().size >= BUNDLE_CATEGORY_THRESHOLD
        ? afterBulk * BUNDLE_RATE
        : 0;
    const afterBundle = afterBulk - bundleDiscount;

    // Cart: remaining total > $100 -> 10% off
    const cartDiscount = afterBundle > CART_TOTAL_THRESHOLD ? afterBundle * CART_RATE : 0;

    const totalDiscount = this.round2(bulkDiscount + bundleDiscount + cartDiscount);

    return {
      bulkDiscount: this.round2(bulkDiscount),
      bundleDiscount: this.round2(bundleDiscount),
      cartDiscount: this.round2(cartDiscount),
      totalDiscount,
    };
  }

  getSimilarProducts(availableProducts: Product[]): SimilarProduct[] {
    if (this.isEmpty()) return [];

    const cartTags = new Set<string>();
    for (const { product } of this.items.values()) {
      for (const tag of product.tags ?? []) {
        cartTags.add(tag.trim().toLowerCase());
      }
    }
    if (cartTags.size === 0) return [];

    return availableProducts
      .filter((product) => !this.items.has(product.id))
      .map((product) => {
        const uniqueTags = new Set((product.tags ?? []).map((t) => t.trim().toLowerCase()));
        let matchCount = 0;
        for (const tag of uniqueTags) {
          if (cartTags.has(tag)) matchCount++;
        }
        return { product, matchCount };
      })
      .filter(({ matchCount }) => matchCount >= MIN_TAG_MATCHES)
      .sort((a, b) => b.matchCount - a.matchCount)
      .slice(0, MAX_SUGGESTIONS);
  }

  
  getBundleSuggestions(availableProducts: Product[]): Product[] {
    const cartCategories = this.getCartCategories();

    return availableProducts
      .filter((product) => {
        const category = product.category?.trim().toLowerCase();
        return Boolean(category) && !cartCategories.has(category!) && !this.items.has(product.id);
      })
      .sort((a, b) => a.price - b.price)
      .slice(0, MAX_SUGGESTIONS);
  }

  private getCartCategories(): Set<string> {
    const categories = new Set<string>();
    for (const { product } of this.items.values()) {
      const category = product.category?.trim().toLowerCase();
      if (category) categories.add(category);
    }
    return categories;
  }

  private assertValidProduct(product: Product): void {
    if (!product || typeof product.id !== "number") {
      throw new Error("Invalid product: a product with a numeric id is required");
    }
    if (typeof product.price !== "number" || product.price < 0 || !Number.isFinite(product.price)) {
      throw new Error(`Invalid price for "${product.name}": must be a non-negative number`);
    }
  }

  private assertValidQuantity(quantity: number): void {
    if (!Number.isInteger(quantity) || quantity <= 0) {
      throw new Error(`Invalid quantity ${quantity}: must be a positive integer`);
    }
  }

  private round2(value: number): number {
    return Math.round(value * 100) / 100;
  }
}

// Simple text UI

function money(value: number): string {
  return `$${value.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

function renderCart(cart: ShoppingCart, availableProducts: Product[] = []): string {
  const lines: string[] = ["SHOPPING CART", "-".repeat(40)];

  if (cart.isEmpty()) {
    lines.push("(empty)");
    return lines.join("\n");
  }

  for (const { product, quantity } of cart.getItems()) {
    const label = `${product.name} x${quantity}`;
    lines.push(`${label.padEnd(26)}${money(product.price * quantity)}`);
  }

  const { subtotal, discounts, total } = cart.getTotal();
  lines.push("-".repeat(40));
  lines.push(`${"Subtotal:".padEnd(26)}${money(subtotal)}`);
  if (discounts.bulkDiscount > 0) lines.push(`${"Bulk (15%):".padEnd(26)}-${money(discounts.bulkDiscount)}`);
  if (discounts.bundleDiscount > 0) lines.push(`${"Bundle (5%):".padEnd(26)}-${money(discounts.bundleDiscount)}`);
  if (discounts.cartDiscount > 0) lines.push(`${"Discount (10%):".padEnd(26)}-${money(discounts.cartDiscount)}`);
  lines.push("-".repeat(40));
  lines.push(`${"TOTAL:".padEnd(26)}${money(total)}`);

  const similar = cart.getSimilarProducts(availableProducts);
  if (similar.length > 0) {
    lines.push("", "[You might also like...]");
    for (const { product, matchCount } of similar) {
      lines.push(`- ${product.name} - ${money(product.price)} (${matchCount} matching tags) [Add to Cart]`);
    }
  }

  const bundles = cart.getBundleSuggestions(availableProducts);
  if (bundles.length > 0) {
    lines.push("", "[Complete your bundle...]");
    for (const product of bundles) {
      lines.push(`- ${product.name} (${product.category}) - ${money(product.price)} [Add to Cart]`);
    }
  }

  return lines.join("\n");
}

// Test cases

function assertEqual(label: string, actual: unknown, expected: unknown): void {
  const ok = JSON.stringify(actual) === JSON.stringify(expected);
  console.log(`${ok ? "PASS" : "FAIL"}  ${label}`);
  if (!ok) {
    console.log(`      expected: ${JSON.stringify(expected)}`);
    console.log(`      actual:   ${JSON.stringify(actual)}`);
  }
}

// Sample products
const laptop: Product = { id: 1, name: "Laptop", price: 999, category: "Electronics", tags: ["computer", "work", "portable"] };
const mouse: Product = { id: 2, name: "Wireless Mouse", price: 25, category: "Electronics", tags: ["computer", "work", "wireless"] };
const keyboard: Product = { id: 3, name: "Mechanical Keyboard", price: 89, category: "Electronics", tags: ["computer", "work", "gaming"] };
const headphones: Product = { id: 4, name: "Headphones", price: 150, category: "Audio", tags: ["music", "wireless", "portable"] };

// Example: laptop + 2 mice -> 10% cart discount
{
  const cart = new ShoppingCart();
  cart.addItem(laptop, 1);
  cart.addItem(mouse, 2);

  const totals = cart.getTotal();
  assertEqual("example: subtotal", totals.subtotal, 1049);
  assertEqual("example: 10% cart discount", totals.discounts.cartDiscount, 104.9);
  assertEqual("example: total", totals.total, 944.1);

  // Similar products: keyboard shares (computer, work); headphones share (wireless, portable)
  const similar = cart.getSimilarProducts([keyboard, headphones]);
  assertEqual(
    "example: similar products",
    similar.map((s) => s.product.name),
    ["Mechanical Keyboard", "Headphones"]
  );

  console.log("\n" + renderCart(cart, [keyboard, headphones]) + "\n");

  // Add 3 keyboards: bulk 15% on keyboards, then 10% cart discount on the rest.
  cart.addItem(keyboard, 3);
  const totals2 = cart.getTotal();
  assertEqual("example+bulk: subtotal", totals2.subtotal, 1316);
  assertEqual("example+bulk: bulk discount (15% of 267)", totals2.discounts.bulkDiscount, 40.05);
  // 1316 - (40.05 bulk + 127.595 cart) = 1148.355, rounded to cents
  assertEqual("example+bulk: total", totals2.total, 1148.35);
}

// Test 1: basic 10% discount when total > $100 
{
  const cart = new ShoppingCart();
  cart.addItem({ id: 1, name: "Item", price: 150, category: "A", tags: [] }, 1);
  const totals = cart.getTotal();
  assertEqual("test 1: 10% off total > $100", totals.total, 135);
}

// Test 2: quantity discount (3+ of same item -> 15% off those items)
{
  const cart = new ShoppingCart();
  cart.addItem({ id: 2, name: "Pen", price: 5, category: "B", tags: [] }, 3);
  const totals = cart.getTotal();
  assertEqual("test 2: 15% bulk discount", totals.discounts.bulkDiscount, 2.25);
  assertEqual("test 2: total", totals.total, 12.75);
}

// Test 3: bundle discount stacks with cart discount (best combo)
{
  const cart = new ShoppingCart();
  cart.addItem({ id: 3, name: "X", price: 40, category: "A", tags: [] }, 1);
  cart.addItem({ id: 4, name: "Y", price: 40, category: "B", tags: [] }, 1);
  cart.addItem({ id: 5, name: "Z", price: 40, category: "C", tags: [] }, 1);
  const totals = cart.getTotal();
  // 5% bundle on 120 = 6, then 10% on remaining 114 = 11.40 -> total 102.60
  assertEqual("test 3: bundle discount", totals.discounts.bundleDiscount, 6);
  assertEqual("test 3: cart discount", totals.discounts.cartDiscount, 11.4);
  assertEqual("test 3: total", totals.total, 102.6);
}

// Test 4: similar products sorted by match count
{
  const cart = new ShoppingCart();
  cart.addItem({ id: 1, name: "Laptop", price: 999, category: "Electronics", tags: ["computer", "work"] }, 1);
  const available: Product[] = [
    { id: 6, name: "Mouse", price: 25, category: "Electronics", tags: ["computer", "work", "wireless"] }, // 2 matches
    { id: 7, name: "Monitor", price: 300, category: "Electronics", tags: ["computer"] }, // 1 match
    { id: 8, name: "Desk", price: 200, category: "Furniture", tags: ["work", "office"] }, // 1 match
  ];
  // Only Mouse shares 2+ tags
  const similar = cart.getSimilarProducts(available);
  assertEqual("test 4: similar (2+ tag matches only)", similar.map((s) => s.product.name), ["Mouse"]);

  // Bundle suggestions: Desk is the only product from a category not in the cart
  const bundles = cart.getBundleSuggestions(available);
  assertEqual("test 4: bundle suggestions", bundles.map((p) => p.name), ["Desk"]);
}

// Edge cases
{
  const cart = new ShoppingCart();

  // Empty cart
  assertEqual("edge: empty cart totals", cart.getTotal(), {
    subtotal: 0,
    discounts: { bulkDiscount: 0, bundleDiscount: 0, cartDiscount: 0, totalDiscount: 0 },
    total: 0,
  });
  assertEqual("edge: empty cart similar", cart.getSimilarProducts([laptop]), []);

  // Invalid quantities are rejected
  let threw = false;
  try {
    cart.addItem(laptop, 0);
  } catch {
    threw = true;
  }
  assertEqual("edge: zero quantity rejected", threw, true);

  threw = false;
  try {
    cart.addItem(laptop, -2);
  } catch {
    threw = true;
  }
  assertEqual("edge: negative quantity rejected", threw, true);

  // Duplicate adds merge quantities
  cart.addItem(mouse, 1);
  cart.addItem(mouse, 2);
  assertEqual("edge: duplicate adds merge", cart.getItems()[0].quantity, 3);

  // updateQuantity to 0 removes the item; updating a missing item throws
  cart.updateQuantity(mouse.id, 0);
  assertEqual("edge: quantity 0 removes item", cart.isEmpty(), true);

  threw = false;
  try {
    cart.updateQuantity(999, 1);
  } catch {
    threw = true;
  }
  assertEqual("edge: update missing item throws", threw, true);

  // Products with no tags or category are handled gracefully
  cart.addItem({ id: 10, name: "Mystery Box", price: 20 }, 1);
  assertEqual("edge: no tags -> no similar matches", cart.getSimilarProducts([laptop]), []);
  assertEqual("edge: no category -> not counted for bundle", cart.getTotal().discounts.bundleDiscount, 0);
}

export { ShoppingCart, renderCart };
export type { Product, CartItem, CartTotals, DiscountBreakdown, SimilarProduct };
