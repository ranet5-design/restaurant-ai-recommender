// src/test_recommendation.js
/**
 * Simple demonstration of the recommendation engine.
 * Run with:
 *   node src/test_recommendation.js
 */

const { recommendDishes } = require('./recommendation');

// Example user profile – preferences the user might specify:
const userProfile = {
  ingredients: ['truffle', 'saffron', 'beef', 'chocolate', 'seafood', 'pepper'],
  minPrice: 15,
  maxPrice: 30,
  spiceScore: 2, // mild‑to‑medium
};

// Simulated past ratings of the current user (dishId => rating 1‑5)
const currentUserRatings = {
  'dish-001-01': 5, // loved Truffle Tagliolini
  'dish-003-02': 2, // disliked a random dish
};

const topN = 5;
const recommendations = recommendDishes(userProfile, currentUserRatings, topN);

console.log('=== Top 5 Dish Recommendations ===');
recommendations.forEach((rec, i) => {
  console.log(`${i + 1}. ${rec.name} (Restaurant: ${rec.restaurant})`);
  console.log(`   Final Score: ${rec.score.toFixed(3)}`);
  console.log('   Components:', rec.components);
});
