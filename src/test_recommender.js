// src/test_recommender.js
// Simple demonstration of the recommendation engine.
// Run with: node src/test_recommender.js

const {
  dishes,
  contentMatchScore,
  sentimentScore,
  collaborativeScore,
  finalDishScore,
  extractAspects,
} = require('./recommender');

// ---------------------------------------------------------------
// Example user preference profile (content‑based)
// ---------------------------------------------------------------
const userProfile = {
  // Ingredients the user likes (e.g., loves truffle, avocado, chicken)
  preferredIngredients: ['truffle', 'avocado', 'chicken', 'tomato', 'basil'],
  // Maximum price the user considers affordable (USD)
  maxPrice: 30,
  // Desired spice level (string as used in dataset)
  desiredSpice: 'Mild',
};

// Simulated target user for collaborative filtering – pick an existing reviewer name.
// We'll use a reviewer that appears in the dataset; pick the first unique name.
const targetUser = 'Elena Rossi';

console.log('--- Example Recommendation Run ---');
console.log('User profile:', userProfile);
console.log('Target collaborative user:', targetUser);

// Compute scores for all dishes and keep top 5.
const scored = dishes.map(dish => ({
  id: dish.id,
  name: dish.name,
  restaurant: dish.restaurant_name,
  contentScore: contentMatchScore(dish, userProfile),
  sentimentScore: sentimentScore(dish.id),
  collabScore: collaborativeScore(targetUser, dish.id),
  finalScore: finalDishScore(dish, userProfile, targetUser),
}));

// Sort descending by finalScore
scored.sort((a, b) => b.finalScore - a.finalScore);

const topN = 5;
console.log(`\nTop ${topN} recommended dishes:`);
for (let i = 0; i < topN; i++) {
  const d = scored[i];
  console.log(`${i + 1}. ${d.name} (${d.restaurant})`);
  console.log(`   Final Score: ${d.finalScore.toFixed(3)} | Sentiment: ${d.sentimentScore.toFixed(2)} | Content: ${d.contentScore.toFixed(2)} | Collab: ${d.collabScore.toFixed(2)}`);
  console.log('   Aspects from reviews:', extractAspects(d.id));
}
