# 📊 Restaurant & Dish Recommendation Synthetic Dataset

This directory contains a synthetic dataset specifically engineered for benchmarking and developing AI-powered restaurant and dish recommendation systems.

---

## 🎯 Design Purpose & Key Characteristics

A common failure mode in restaurant recommenders is assuming that **Restaurant Rating = Dish Quality**. In reality:
1. Highly-rated restaurants (e.g. 4.8★ - 4.9★) often have specific menu items that are underwhelming, overly salty, poorly prepared, or overpriced.
2. Moderate or lower-tier restaurants (e.g. 4.2★ - 4.3★) frequently feature signature dishes that outshine high-end competitors.
3. Customer review text contains rich culinary nuance (texture, seasoning, spice levels, freshness, value) that simple star ratings fail to capture.

This dataset introduces synthetic data with realistic dish-level sentiment variation to enable multi-layered recommendation algorithms.

---

## 📁 File Structure

| File | Format | Description |
| :--- | :--- | :--- |
| [`restaurants.json`](restaurants.json) | Hierarchical JSON | Master dataset with 15 restaurants containing nested dishes and dish reviews. |
| [`restaurants_list.json`](restaurants_list.json) | Flat JSON | Normalized table of 15 restaurants with overall ratings, price tiers, and attributes. |
| [`dishes.json`](dishes.json) | Flat JSON | Normalized table of 90 dishes with ingredient lists, prices, spice levels, and average ratings. |
| [`reviews.json`](reviews.json) | Flat JSON | Normalized table of 395 individual reviews with ratings, sentiments, timestamps, and realistic critique text. |
| [`dataset_summary.json`](dataset_summary.json) | Summary JSON | Aggregated statistics, distribution metrics, and dish-vs-restaurant discrepancy mappings. |

---

## 📐 Schema Definitions

### Restaurant Schema
```json
{
  "id": "rest-001",
  "name": "Trattoria Bella Vista",
  "cuisine_type": "Italian",
  "overall_star_rating": 4.8,
  "price_range": "$$$",
  "address": "412 Bella Vista Way, North Beach, CA 94133",
  "phone": "(415) 555-0182",
  "features": ["Handmade Pasta", "Wood-Fired Oven", "Outdoor Patio", "Extensive Wine List"],
  "dishes": [ /* Array of Dish objects */ ]
}
```

### Dish Schema
```json
{
  "id": "dish-001-01",
  "restaurant_id": "rest-001",
  "restaurant_name": "Trattoria Bella Vista",
  "name": "Truffle Tagliolini",
  "category": "Pasta / Mains",
  "description": "Handcrafted egg tagliolini tossed in emulsified black winter truffle butter, finished with 24-month Parmigiano Reggiano and freshly shaved truffles.",
  "ingredients": [
    "Handmade Egg Tagliolini",
    "Black Truffle Butter",
    "Parmigiano Reggiano 24-Month",
    "Fresh Black Winter Truffle Shavings",
    "Sea Salt",
    "Cracked White Pepper"
  ],
  "price": 26.00,
  "spice_level": "None",
  "spice_score": 0,
  "dietary": ["Vegetarian", "Nut-Free"],
  "reviews": [ /* Array of Review objects */ ]
}
```

### Review Schema
```json
{
  "id": "rev-001-01-01",
  "dish_id": "dish-001-01",
  "dish_name": "Truffle Tagliolini",
  "restaurant_id": "rest-001",
  "restaurant_name": "Trattoria Bella Vista",
  "reviewer_name": "Elena Rossi",
  "rating": 5,
  "sentiment": "positive",
  "review_text": "Hands down the best pasta in town. The truffle aroma hits you before the plate even lands on the table.",
  "date": "2026-06-14"
}
```

---

## 📈 Dataset Summary & Statistics

- **Total Restaurants**: 15
- **Total Dishes**: 90 (6 per restaurant)
- **Total Reviews**: 395 (4 to 5 per dish)
- **Cuisines**: 15 distinct global cuisines:
  1. Italian (`Trattoria Bella Vista`)
  2. Japanese (`Sakura Omakase & Izakaya`)
  3. Mexican (`Taquería El Fuego Sagrado`)
  4. Indian (`Royal Saffron Spice Lounge`)
  5. Thai (`Bangkok Lotus House`)
  6. French (`Le Bistro Provençal`)
  7. Vietnamese (`Phở & Saigon Street`)
  8. Mediterranean / Greek (`Aegean Breeze Taverna`)
  9. Korean (`Seoul Garden BBQ & Pocha`)
  10. American BBQ (`Smokey Mountain Pit BBQ`)
  11. Ethiopian (`Abyssinia Heritage Kitchen`)
  12. Spanish Tapas (`La Taberna del Sol`)
  13. Chinese Sichuan (`Chengdu Chili Garden`)
  14. Middle Eastern / Levantine (`Al-Madina Charcoal Grill`)
  15. Peruvian Nikkei (`Lima Fuego Nikkei`)

---

## ⚖️ Sentiment & Rating Discrepancies (Demonstration of Non-Equivalence)

| Restaurant | Rest. Rating | Standout Dish (High Rating) | Underperforming Dish (Low Rating) |
| :--- | :---: | :--- | :--- |
| **Trattoria Bella Vista** | 4.8★ | Truffle Tagliolini (4.6★) | Tiramisu Tradizionale (2.0★) |
| **Sakura Omakase & Izakaya** | 4.9★ | Tokujyo Nigiri Tasting (4.8★) | A5 Wagyu Beef Gyoza (2.0★) |
| **Taquería El Fuego Sagrado** | 4.4★ | Quesabirria con Consomé (4.8★) | Enchiladas Suizas Verdes (2.0★) |
| **Royal Saffron Spice Lounge** | 4.6★ | Old Delhi Butter Chicken (4.6★) | Kashmiri Lamb Rogan Josh (2.0★) |
| **Bangkok Lotus House** | 4.5★ | Pad Kra Pao Gai (4.8★) | Green Curry Beef (1.8★) |
| **Le Bistro Provençal** | 4.7★ | Confit de Canard (4.8★) | Soupe à l'Oignon Gratinée (1.8★) |
| **Phở & Saigon Street** | 4.3★ | Phở Đặc Biệt (4.8★) | Bánh Mì Thịt Nguội (1.8★) |
| **Aegean Breeze Taverna** | 4.6★ | Charred Aegean Octopus (4.8★) | Classic Baked Moussaka (2.0★) |
| **Seoul Garden BBQ & Pocha** | 4.5★ | LA Galbi Short Ribs (4.8★) | Haemul Pajeon (2.0★) |
| **Smokey Mountain Pit BBQ** | 4.2★ | Texas Style Smoked Brisket (4.6★) | Four-Cheese Baked Mac & Cheese (1.6★) |
| **Abyssinia Heritage Kitchen** | 4.7★ | Doro Wat Chicken Stew (4.8★) | Gomen Collard Greens (1.8★) |
| **La Taberna del Sol** | 4.4★ | Gambas al Ajillo (4.6★) | Patatas Bravas (1.8★) |
| **Chengdu Chili Garden** | 4.6★ | Authentic Sichuan Mapo Tofu (4.8★) | Dan Dan Mian (2.0★) |
| **Al-Madina Charcoal Grill** | 4.3★ | Mixed Charcoal Grill Platter (4.8★) | Creamy Hummus Bil Tahina (2.0★) |
| **Lima Fuego Nikkei** | 4.8★ | Hamachi Tiradito (4.8★) | Classic Lomo Saltado (2.0★) |
