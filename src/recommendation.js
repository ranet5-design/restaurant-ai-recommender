// src/recommendation.js
/**
 * Recommendation Engine for Restaurant AI Dataset
 * -------------------------------------------------
 * Implements three explainable recommendation components:
 *   1. Content‑based matching – ingredient overlap + price/spice similarity
 *   2. Sentiment / aspect extraction – aggregates review sentiment & extracts key aspects
 *   3. Collaborative filtering – simulated user‑based similarity
 * The final dish score combines the components with weights:
 *   sentiment 40%, content‑match 25%, collaborative 20%, price/value 15%
 *
 * No UI / frontend code is required – this module can be imported and run from a
 * simple Node script (see test_recommendation.js).
 */

const fs = require('fs');
const path = require('path');

// -----------------------------------------------------------------------------
// Helper: Load JSON data from the /data folder (relative to project root)
// -----------------------------------------------------------------------------
function loadJson(fileName) {
  const filePath = path.join(__dirname, '..', 'data', fileName);
  return JSON.parse(fs.readFileSync(filePath, 'utf8'));
}

const restaurants = loadJson('restaurants.json'); // unused directly but available for extensions
const dishes = loadJson('dishes.json');
const reviews = loadJson('reviews.json');

// -----------------------------------------------------------------------------
// 1. Content‑based matching
// -----------------------------------------------------------------------------
/**
 * Compute ingredient overlap between a user‑preferred ingredient list and a dish.
 * Returns a value between 0 and 1.
 */
function ingredientOverlapScore(userIngredients, dishIngredients) {
  const userSet = new Set(userIngredients.map(i => i.toLowerCase()));
  const dishSet = new Set(dishIngredients.map(i => i.toLowerCase()));
  const intersection = [...userSet].filter(i => dishSet.has(i)).length;
  const union = new Set([...userSet, ...dishSet]).size;
  return union === 0 ? 0 : intersection / union;
}

/**
 * Price similarity – the closer a dish price is to the user's target price range,
 * the higher the score. Returns 0‑1.
 */
function priceSimilarityScore(dishPrice, pref) {
  const { minPrice, maxPrice } = pref;
  const range = maxPrice - minPrice || 1; // avoid division by zero
  const midpoint = (minPrice + maxPrice) / 2;
  const distance = Math.abs(dishPrice - midpoint) / (range / 2);
  return 1 - Math.min(distance, 1);
}

/**
 * Spice similarity – compare dish's numeric spice_score (0‑5) with user's
 * preferred spice_score (0‑5). Returns 0‑1.
 */
function spiceSimilarityScore(dishSpiceScore, prefSpiceScore) {
  const distance = Math.abs(dishSpiceScore - prefSpiceScore) / 5; // normalise 0‑5
  return 1 - distance;
}

/**
 * Aggregate content‑based score (weights are explainable). Returns 0‑1.
 */
function contentBasedScore(userPref, dish) {
  const ingScore = ingredientOverlapScore(userPref.ingredients, dish.ingredients);
  const prcScore = priceSimilarityScore(dish.price, userPref);
  const spiScore = spiceSimilarityScore(dish.spice_score, userPref.spiceScore);
  // Ingredients get the dominant weight (0.6) and the other two split the rest.
  return 0.6 * ingScore + 0.2 * prcScore + 0.2 * spiScore;
}

// -----------------------------------------------------------------------------
// 2. Sentiment / aspect extraction
// -----------------------------------------------------------------------------
/**
 * Keyword map for aspect detection. Each key corresponds to a high‑level aspect;
 * the array lists representative words that indicate that aspect.
 */
const ASPECT_KEYWORDS = {
  taste: ['taste', 'flavor', 'savory', 'sweet', 'salty', 'bitter', 'sour', 'umami'],
  spice: ['spicy', 'heat', 'hot', 'mild', 'pepper', 'chili', 'cayenne'],
  freshness: ['fresh', 'stale', 'soggy', 'wet', 'dry', 'crisp', 'raw'],
  value: ['price', 'value', 'expensive', 'cheap', 'overpriced', 'worth'],
  texture: ['texture', 'chewy', 'soft', 'hard', 'creamy', 'crunchy', 'rubbery'],
};

/**
 * Extract aspects mentioned in a review text.
 */
function extractAspects(text) {
  const lowered = text.toLowerCase();
  const found = [];
  for (const [aspect, words] of Object.entries(ASPECT_KEYWORDS)) {
    if (words.some(w => lowered.includes(w))) {
      found.push(aspect);
    }
  }
  return found;
}

/**
 * Compute average sentiment score (0‑1) for a dish and collect the most common
 * aspects mentioned across its reviews.
 */
function sentimentAndAspects(dishId) {
  const dishReviews = reviews.filter(r => r.dish_id === dishId);
  if (!dishReviews.length) {
    return { sentimentScore: 0, aspects: [] };
  }
  const totalRating = dishReviews.reduce((sum, r) => sum + (r.rating || 0), 0);
  const sentimentScore = totalRating / (dishReviews.length * 5); // normalise to 0‑1
  // Gather aspect frequencies
  const aspectFreq = {};
  dishReviews.forEach(r => {
    const aspects = extractAspects(r.review_text || '');
    aspects.forEach(a => {
      aspectFreq[a] = (aspectFreq[a] || 0) + 1;
    });
  });
  const topAspects = Object.entries(aspectFreq)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(a => a[0]);
  return { sentimentScore, aspects: topAspects };
}

// -----------------------------------------------------------------------------
// 3. Collaborative filtering (simulated users)
// -----------------------------------------------------------------------------
/**
 * Generate a few simulated users with random dish ratings for demonstration.
 * In a production system this data would be persisted.
 */
function generateSimulatedUsers(numUsers = 5) {
  const simUsers = [];
  const dishIds = dishes.map(d => d.id);
  for (let u = 1; u <= numUsers; u++) {
    const ratings = {};
    const sampleSize = Math.floor(dishIds.length * (0.3 + Math.random() * 0.2)); // 30‑50 % of dishes
    const shuffled = dishIds.slice().sort(() => Math.random() - 0.5);
    shuffled.slice(0, sampleSize).forEach(id => {
      // rating 1‑5, biased toward higher values for realism
      const rating = Math.max(1, Math.round(3 + Math.random() * 2));
      ratings[id] = rating;
    });
    simUsers.push({ userId: `sim-${u}`, ratings });
  }
  return simUsers;
}

/**
 * Cosine similarity between two users' rating vectors (consider only overlapping dishes).
 */
function cosineSimilarity(ratingsA, ratingsB) {
  let dot = 0,
    normA = 0,
    normB = 0;
  for (const dishId in ratingsA) {
    if (ratingsB[dishId] !== undefined) {
      dot += ratingsA[dishId] * ratingsB[dishId];
    }
    normA += ratingsA[dishId] * ratingsA[dishId];
  }
  for (const dishId in ratingsB) {
    normB += ratingsB[dishId] * ratingsB[dishId];
  }
  if (normA === 0 || normB === 0) return 0;
  return dot / (Math.sqrt(normA) * Math.sqrt(normB));
}

/**
 * Collaborative recommendation score for a dish based on similar simulated users.
 * Returns a normalised 0‑1 value.
 */
function collaborativeScore(currentUserRatings, dishId, simUsers, topK = 3) {
  const sims = simUsers.map(u => ({
    userId: u.userId,
    similarity: cosineSimilarity(currentUserRatings, u.ratings),
    rating: u.ratings[dishId] || 0,
  }));
  // Keep only users who actually rated the dish
  const withRating = sims.filter(s => s.rating > 0);
  if (!withRating.length) return 0;
  const top = withRating.sort((a, b) => b.similarity - a.similarity).slice(0, topK);
  const weightedSum = top.reduce((sum, s) => sum + s.rating * s.similarity, 0);
  const weightTotal = top.reduce((sum, s) => sum + s.similarity, 0) || 1;
  const avgRating = weightedSum / weightTotal; // still 1‑5 scale
  return avgRating / 5; // normalise to 0‑1
}

// -----------------------------------------------------------------------------
// Final recommendation aggregation
// -----------------------------------------------------------------------------
/**
 * Compute the final score for a dish given a user profile & past ratings.
 */
function finalDishScore(userProfile, dish, currentUserRatings, simUsers) {
  const contentScore = contentBasedScore(userProfile, dish); // 0‑1
  const { sentimentScore } = sentimentAndAspects(dish.id);
  const collabScore = collaborativeScore(currentUserRatings, dish.id, simUsers);
  const priceValueScore = priceSimilarityScore(dish.price, userProfile); // proxy for value

  const score =
    0.40 * sentimentScore +
    0.25 * contentScore +
    0.20 * collabScore +
    0.15 * priceValueScore;

  return { score, components: { sentimentScore, contentScore, collabScore, priceValueScore } };
}

/**
 * Produce a ranked list of dish recommendations for a given user.
 */
function recommendDishes(userProfile, currentUserRatings, topN = 5) {
  const simUsers = generateSimulatedUsers();
  const results = dishes.map(dish => {
    const { score, components } = finalDishScore(userProfile, dish, currentUserRatings, simUsers);
    return { dishId: dish.id, name: dish.name, restaurant: dish.restaurant_name, score, components };
  });
  results.sort((a, b) => b.score - a.score);
  return results.slice(0, topN);
}

// -----------------------------------------------------------------------------
// Exported API (CommonJS for Node)
// -----------------------------------------------------------------------------
module.exports = {
  loadJson,
  contentBasedScore,
  sentimentAndAspects,
  collaborativeScore,
  finalDishScore,
  recommendDishes,
};
