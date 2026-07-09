# Developer Algorithm Assessment (1 Hour)

## Problem: Smart Shopping Cart with Product Recommendations

### Background
You're building a shopping cart that suggests products based on what's already in the cart, with smart bundling and discount calculation.

---

## Requirements

Implement a shopping cart system with the following features:

### 1. Cart Structure
- Each product has: `id`, `name`, `price`, `category`, `tags` (array of strings)
- Track quantity of each product
- Calculate subtotal, discounts, and total

### 2. Core Functions to Implement
```javascript
class ShoppingCart {
  addItem(product, quantity)
  removeItem(productId)
  updateQuantity(productId, quantity)
  getTotal()
  applyDiscounts()
  getSimilarProducts(availableProducts)
  getBundleSuggestions(availableProducts)
}
```

### 3. Algorithm Requirements

#### Discount Rules:
- 10% off when cart total > $100
- Buy 3+ of same item: 15% off those items
- Bundle discount: If cart has products from 3+ different categories, 5% off entire order
- Apply best discount combination for customer

#### Product Recommendations:
- `getSimilarProducts()`: Find products that share 2+ tags with cart items, sorted by match count
- `getBundleSuggestions()`: Find products from categories NOT in cart, sorted by price (cheapest first)
- Return max 5 suggestions per method

### 4. Edge Cases to Handle
- Empty cart
- Duplicate products
- Invalid quantities (negative, zero)
- Products with no tags or category
- Discount stacking rules

---

## Example
```javascript
const cart = new ShoppingCart();

// Sample products
const laptop = { 
  id: 1, 
  name: "Laptop", 
  price: 999, 
  category: "Electronics", 
  tags: ["computer", "work", "portable"] 
};

const mouse = { 
  id: 2, 
  name: "Wireless Mouse", 
  price: 25, 
  category: "Electronics", 
  tags: ["computer", "work", "wireless"] 
};

const keyboard = { 
  id: 3, 
  name: "Mechanical Keyboard", 
  price: 89, 
  category: "Electronics", 
  tags: ["computer", "work", "gaming"] 
};

const headphones = { 
  id: 4, 
  name: "Headphones", 
  price: 150, 
  category: "Audio", 
  tags: ["music", "wireless", "portable"] 
};

// Add items to cart
cart.addItem(laptop, 1);
cart.addItem(mouse, 2);

console.log(cart.getTotal());
// Expected: { subtotal: 1049, discount: 104.90, total: 944.10 }
// Reason: Cart > $100, so 10% off

// Get similar products (shares tags with cart items)
const available = [keyboard, headphones];
console.log(cart.getSimilarProducts(available));
// Expected: [keyboard, headphones]
// keyboard has 2 matching tags with cart items (computer, work)
// headphones has 2 matching tags (wireless, portable)

// Add keyboard to trigger bundle discount
cart.addItem(keyboard, 3);
console.log(cart.getTotal());
// Expected: subtotal: 1316, discount: ~262, total: ~1054
// 15% off keyboards (qty 3+) + 5% bundle (3 categories) or 10% total
// Should apply best combination
```

---

## Visual Component (Simple UI)

Create a basic interface showing:
```
SHOPPING CART
----------------------------------
Laptop x1          $999.00
Wireless Mouse x2  $50.00
----------------------------------
Subtotal:          $1,049.00
Discount (10%):    -$104.90
----------------------------------
TOTAL:             $944.10

[You might also like...]
- Mechanical Keyboard - $89.00 [Add to Cart]
- Headphones - $150.00 [Add to Cart]
```

You can use:
- Plain HTML/CSS/JavaScript
- React, Vue, or Angular
- Any UI framework (Bootstrap, Tailwind, etc.)

**Focus on functionality over styling** - a simple, clean interface is perfectly fine.

---

## Evaluation Criteria

### Algorithm & Logic (40%)
- Correct discount calculation logic
- Efficient product matching algorithm (tag comparison)
- Proper sorting of recommendations
- Handles all discount stacking rules correctly

### Code Quality (25%)
- Clean class structure
- Good method organization
- Readable variable names
- Comments on complex calculations

### Edge Cases & Validation (20%)
- Input validation (quantities, prices)
- Empty cart handling 
- Prevents invalid states
- Proper error messages

### UI Implementation (15%)
- Functional interface
- Cart displays correctly
- Recommendations shown
- Add/remove/update works

---

## Key Algorithms to Consider

### 1. Discount Optimization
- Try all discount combinations
- Return combination with lowest total for customer
- Consider order of operations

### 2. Tag Matching (for similar products)
```
For each available product:
  - Count matching tags with all cart items
  - Score = number of matching tags
  - Sort by score (descending)
  - Return top 5
```

### 3. Category Analysis (for bundles)
```
- Extract unique categories from cart
- Filter available products NOT in those categories
- Sort by price (ascending)
- Return top 5
```

---

## Test Cases to Include
```javascript
// Test 1: Basic discount
cart.addItem({ id: 1, name: "Item", price: 150, category: "A", tags: [] }, 1);
// Expected: 10% off (total > $100)

// Test 2: Quantity discount
cart.addItem({ id: 2, name: "Pen", price: 5, category: "B", tags: [] }, 3);
// Expected: 15% off pens

// Test 3: Bundle discount
cart.addItem({ id: 3, name: "X", price: 40, category: "A", tags: [] }, 1);
cart.addItem({ id: 4, name: "Y", price: 40, category: "B", tags: [] }, 1);
cart.addItem({ id: 5, name: "Z", price: 40, category: "C", tags: [] }, 1);
// Expected: 5% bundle discount + 10% total (best combo)

// Test 4: Similar products
cart.addItem({ id: 1, name: "Laptop", price: 999, category: "Electronics", 
               tags: ["computer", "work"] }, 1);
const available = [
  { id: 6, name: "Mouse", price: 25, category: "Electronics", 
    tags: ["computer", "work", "wireless"] }, // 2 matches
  { id: 7, name: "Monitor", price: 300, category: "Electronics", 
    tags: ["computer"] }, // 1 match
  { id: 8, name: "Desk", price: 200, category: "Furniture", 
    tags: ["work", "office"] } // 1 match
];
// Expected order: Mouse (2 matches), then Monitor/Desk (1 match each)
```

---

## Submission Guidelines

- Use JavaScript, TypeScript, or framework of choice
- Include test cases demonstrating your solution
- Add comments explaining discount logic
- Brief note on time complexity for recommendation algorithms
- Working UI (screenshots acceptable if can't run live)

---

## Time Recommendations

- **25 minutes**: Core cart functionality (add, remove, total, discounts)
- **20 minutes**: Recommendation algorithms
- **15 minutes**: Basic UI implementation

---

## Bonus Challenges (if time permits)

- Add "Undo last action" feature
- Implement cart persistence (localStorage)
- Add product search/filter in recommendations
- Animated total updates when items added
- Show savings breakdown per discount type
