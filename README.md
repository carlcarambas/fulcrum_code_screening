 Smart Shopping Cart with Product Recommendations
 Implements the requirements from testFile.md:
   1. Cart structure (id, name, price, category, tags) with per-product quantity
   2. Core functions: addItem, removeItem, updateQuantity, getTotal,
      applyDiscounts, getSimilarProducts, getBundleSuggestions
   3. Discount rules (bulk 15%, bundle 5%, cart 10%) with best stacking
   4. Edge cases: empty cart, duplicates, invalid quantities, missing tags/category
   5. Simple text UI (renderCart) + test cases at the bottom


---
<!-- Separator -->
---


To run, execute command:

```node test.ts```