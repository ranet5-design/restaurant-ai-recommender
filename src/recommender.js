// src/recommender.js
// Recommendation engine using explainable, structured features.
// No external dependencies – plain Node.js (fs, path).

const fs = require('fs');
const path = require('path');

// -----------------------------------------------------------------------------
// Helper: Load JSON from the data folder (relative to project root).
// -----------------------------------------------------------------------------
function loadJSON(filename) {
  const filePath = path.join(__dirname, '..', 'data', filename);
  const raw = fs.readFileSync(filePath, 'utf8');
  return JSON.parse(raw);
}

// Load datasets once (cached).
const dishes = loadJSON('dishes.json');          // Array of dish objects
const reviews = loadJSON('reviews.json');        // Array of review objects
const restaurants = loadJSON('restaurants.json'); // Hierarchical, not needed directly here

// -----------------------------------------------------------------------------
// 1. Content‑based matching
// -----------------------------------------------------------------------------
// Convert spice level string to a numeric score (same as in dataset).
const SPICE_MAP = {
  'None': 0,
  'Mild': 1,
  'Medium': 2,
  'Hot': 3,
  'Extra Hot': 4,
};

/**
 * Compute Jaccard similarity between two ingredient sets.
 */
function ingredientSimilarity(dishIngredients, preferredIngredients) {
  const setA = new Set(dishIngredients.map(i => i.toLowerCase()));
  const setB = new Set(preferredIngredients.map(i => i.toLowerCase()));
  const intersection = [...setA].filter(x => setB.has(x)).length;
  const union = new Set([...setA, ...setB]).size;
  return union === 0 ? 0 : intersection / union; // 0‑1
}

/**
 * Price similarity – 1 if price <= maxPrice, otherwise decays linearly.
 * maxPrice is the highest price we consider affordable for the user.
 */
function priceSimilarity(price, maxPrice) {
  if (price <= maxPrice) return 1;
  // Assume a reasonable ceiling of $100 for scaling.
  const diff = price - maxPrice;
  const scaled = Math.max(0, 1 - diff / 100);
  return scaled; // 0‑1
}

/**
 * Spice similarity – based on numeric spice scores.
 */
function spiceSimilarity(dishSpice, desiredSpice) {
  const dishScore = SPICE_MAP[dishSpice] ?? 0;
  const desiredScore = SPICE_MAP[desiredSpice] ?? 0;
  const diff = Math.abs(dishScore - desiredScore);
  return 1 - diff / 4; // 0‑1 (max diff 4)
}

/**
 * Content‑based score for a single dish.
 * @param {Object} dish – dish object from dishes.json
 * @param {Object} profile – user preference profile
 *   { preferredIngredients:[], maxPrice:number, desiredSpice:string }
 * @returns {number} 0‑1 score
 */
function contentMatchScore(dish, profile) {
  const ingScore = ingredientSimilarity(dish.ingredients, profile.preferredIngredients);
  const prcScore = priceSimilarity(dish.price, profile.maxPrice);
  const spcScore = spiceSimilarity(dish.spice_level, profile.desiredSpice);
  // Weighted combination – ingredients are most important.
  const weighted = (ingScore * 0.6) + (prcScore * 0.2) + (spcScore * 0.2);
  return weighted;
}

// -----------------------------------------------------------------------------
// 2. Sentiment & aspect extraction
// -----------------------------------------------------------------------------
// Map sentiment strings to numeric values.
const SENTIMENT_MAP = { positive: 1, neutral: 0, negative: -1 };

/**
 * Compute average sentiment score for a dish (0‑1 after normalization).
 */
function sentimentScore(dishId) {
  const dishReviews = reviews.filter(r => r.dish_id === dishId);
  if (dishReviews.length === 0) return 0.5; // neutral fallback
  const sum = dishReviews.reduce((acc, rev) => acc + (SENTIMENT_MAP[rev.sentiment] ?? 0), 0);
  const avg = sum / dishReviews.length; // -1 .. 1
  return (avg + 1) / 2; // normalize to 0‑1
}

/**
 * Very lightweight aspect extraction – counts keyword occurrences.
 * Returns a map of aspect -> count.
 */
const ASPECT_KEYWORDS = {
  taste: ['taste', 'flavor', 'savory', 'sweet', 'bitter', 'sour', 'umami'],
  spice: ['spice', 'spicy', 'heat', 'hot', 'mild', 'pepper'],
  freshness: ['fresh', 'freshness', 'crisp', 'ripe'],
  value: ['value', 'price', 'worth', 'expensive', 'cheap', 'reasonable']
};

function extractAspects(dishId) {
  const dishReviews = reviews.filter(r => r.dish_id === dishId);
  const counts = { taste: 0, spice: 0, freshness: 0, value: 0 };
  dishReviews.forEach(r => {
    const text = r.review_text.toLowerCase();
    for (const [aspect, keywords] of Object.entries(ASPECT_KEYWORDS)) {
      for (const kw of keywords) {
        if (text.includes(kw)) {
          counts[aspect] += 1;
          break; // count once per review per aspect
        }
      }
    }
  });
  return counts;
}

// -----------------------------------------------------------------------------
// 3. Collaborative filtering (user‑based)
// -----------------------------------------------------------------------------
/**
 * Build a map of user -> { dishId: rating }
 */
function buildUserRatings() {
  const map = {};
  reviews.forEach(r => {
    const user = r.reviewer_name;
    if (!map[user]) map[user] = {};
    map[user][r.dish_id] = r.rating;
  });
  return map;
}

const userRatings = buildUserRatings(); // cached

/**
 * Simple Pearson correlation on overlapping dishes.
 * Returns a similarity in [0,1] (negative correlations are clamped to 0).
 */
function userSimilarity(userA, userB) {
  const ratingsA = userRatings[userA] || {};
  const ratingsB = userRatings[userB] || {};
  const common = Object.keys(ratingsA).filter(d => d in ratingsB);
  if (common.length === 0) return 0;
  const aVals = common.map(d => ratingsA[d]);
  const bVals = common.map(d => ratingsB[d]);
  const meanA = aVals.reduce((s, v) => s + v, 0) / aVals.length;
  const meanB = bVals.reduce((s, v) => s + v, 0) / bVals.length;
  let num = 0, denA = 0, denB = 0;
  for (let i = 0; i < common.length; i++) {
    const diffA = aVals[i] - meanA;
    const diffB = bVals[i] - meanB;
    num += diffA * diffB;
    denA += diffA * diffA;
    denB += diffB * diffB;
  }
  const denom = Math.sqrt(denA) * Math.sqrt(denB);
  if (denom === 0) return 0;
  const corr = num / denom; // -1..1
  return Math.max(0, corr); // clamp to [0,1]
}

/**
 * Collaborative score for a dish for the target user.
 * @param {string} targetUser – name of the target user (may be simulated).
 * @param {string} dishId – dish to evaluate.
 * @returns {number} score 0‑1 (higher = more likely to be liked).
 */
function collaborativeScore(targetUser, dishId) {
  // If target already rated the dish, return that rating normalized.
  if (userRatings[targetUser] && userRatings[targetUser][dishId] !== undefined) {
    return userRatings[targetUser][dishId] / 5; // normalize 0‑1
  }
  // Aggregate weighted ratings from other users.
  let weightedSum = 0;
  let weightTotal = 0;
  for (const otherUser of Object.keys(userRatings)) {
    if (otherUser === targetUser) continue;
    const sim = userSimilarity(targetUser, otherUser);
    const rating = userRatings[otherUser][dishId];
    if (rating !== undefined && sim > 0) {
      weightedSum += sim * (rating / 5);
      weightTotal += sim;
    }
  }
  if (weightTotal === 0) return 0; // no info
  return weightedSum / weightTotal; // 0‑1
}

// -----------------------------------------------------------------------------
// Final scoring – combines the four components using the requested weights.
// -----------------------------------------------------------------------------
/**
 * Compute a final recommendation score for a dish for a given user/profile.
 * @param {Object} dish – dish object.
 * @param {Object} profile – user preference profile (as for contentMatchScore).
 * @param {string} targetUser – the simulated user name for collaborative part.
 * @returns {number} final score 0‑1.
 */
function finalDishScore(dish, profile, targetUser) {
  const content = contentMatchScore(dish, profile); // 0‑1
  const sentiment = sentimentScore(dish.id); // 0‑1
  const collab = collaborativeScore(targetUser, dish.id); // 0‑1
  const priceVal = priceSimilarity(dish.price, profile.maxPrice); // reuse price similarity as value weight

  // Weights as per specification (percentages sum to 100).
  const final =
    0.40 * sentiment +
    0.25 * content +
    0.20 * collab +
    0.15 * priceVal;
  return final;
}

// -----------------------------------------------------------------------------
// Exported API
// -----------------------------------------------------------------------------
module.exports = {
  loadJSON,
  dishes,
  reviews,
  contentMatchScore,
  sentimentScore,
  extractAspects,
  collaborativeScore,
  finalDishScore,
  SPICE_MAP,
};

// NOTE: The module is deliberately lightweight and does not perform any I/O
// besides the initial data loading. All functions are pure and easily unit‑
// testable.
