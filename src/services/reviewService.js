// src/services/reviewService.js
import { apiClient } from '../config/api';
import { apiCache } from '../utils/apiCache'; // <-- IMPORT CACHE

class ReviewService {
  /**
   * Get all reviews for a recipe (dengan cache)
   */
  async getReviews(recipeId) {
    const cacheKey = `reviews_${recipeId}`;

    // 1️⃣ Cek cache dulu
    const cachedData = apiCache.get(cacheKey);
    if (cachedData) {
      console.log(`[CACHE HIT] ${cacheKey}`);
      return cachedData;
    }

    // 2️⃣ Jika tidak ada cache, panggil API
    try {
      const response = await apiClient.get(`/api/v1/recipes/${recipeId}/reviews`);
      
      // 3️⃣ Simpan hasilnya ke cache (masa berlaku 5 menit)
      apiCache.set(cacheKey, response, 5 * 60 * 1000);
      console.log(`[CACHE SET] ${cacheKey}`);
      return response;
    } catch (error) {
      throw error;
    }
  }

  /**
   * Create review (hapus cache terkait)
   */
  async createReview(recipeId, reviewData) {
    try {
      const response = await apiClient.post(`/api/v1/recipes/${recipeId}/reviews`, reviewData);

      // Invalidasi cache karena ada data baru
      apiCache.invalidate(`recipe_${recipeId}`);
      apiCache.invalidate(`reviews_${recipeId}`);

      return response;
    } catch (error) {
      throw error;
    }
  }

  /**
   * Update review (hapus cache terkait)
   */
  async updateReview(reviewId, reviewData) {
    try {
      const response = await apiClient.put(`/api/v1/reviews/${reviewId}`, reviewData);
      
      // Tidak tahu recipeId-nya, hapus semua cache yang mirip
      apiCache.invalidatePrefix('recipe_');
      apiCache.invalidatePrefix('reviews_');

      return response;
    } catch (error) {
      throw error;
    }
  }

  /**
   * Delete review (hapus cache terkait)
   */
  async deleteReview(reviewId) {
    try {
      const response = await apiClient.delete(`/api/v1/reviews/${reviewId}`);

      apiCache.invalidatePrefix('recipe_');
      apiCache.invalidatePrefix('reviews_');

      return response;
    } catch (error) {
      throw error;
    }
  }
}

export default new ReviewService();
