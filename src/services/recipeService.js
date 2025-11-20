import { apiClient } from '../config/api';

// Buat cache di memori
const recipeCache = new Map();
const recipeByIdCache = new Map();

class RecipeService {
  /**
   * Get all recipes with optional filters
   * @param {Object} params - Query parameters
   */
  async getRecipes(params = {}) {
    const key = JSON.stringify(params); // jadikan parameter sebagai key cache

    // Cek apakah sudah ada di cache
    if (recipeCache.has(key)) {
      console.log('📦 Mengambil data resep dari cache');
      return recipeCache.get(key);
    }

    try {
      console.log('🌐 Fetch data resep dari API');
      const response = await apiClient.get('/api/v1/recipes', { params });

      // Simpan hasil ke cache
      recipeCache.set(key, response);
      return response;
    } catch (error) {
      throw error;
    }
  }

  /**
   * Get recipe by ID
   * @param {string} id - Recipe ID
   */
  async getRecipeById(id) {
    // Cek cache dulu
    if (recipeByIdCache.has(id)) {
      console.log(`📦 Mengambil resep ID ${id} dari cache`);
      return recipeByIdCache.get(id);
    }

    try {
      console.log(`🌐 Fetch resep ID ${id} dari API`);
      const response = await apiClient.get(`/api/v1/recipes/${id}`);

      // Simpan ke cache
      recipeByIdCache.set(id, response);
      return response;
    } catch (error) {
      throw error;
    }
  }

  /**
   * Create new recipe
   */
  async createRecipe(recipeData) {
    try {
      const response = await apiClient.post('/api/v1/recipes', recipeData);

      // Jika data berubah, bersihkan cache supaya tidak usang
      recipeCache.clear();
      recipeByIdCache.clear();

      return response;
    } catch (error) {
      throw error;
    }
  }

  /**
   * Update existing recipe
   */
  async updateRecipe(id, recipeData) {
    try {
      const response = await apiClient.put(`/api/v1/recipes/${id}`, recipeData);

      // Bersihkan cache setelah update
      recipeCache.clear();
      recipeByIdCache.delete(id);

      return response;
    } catch (error) {
      throw error;
    }
  }

  /**
   * Partially update recipe
   */
  async patchRecipe(id, partialData) {
    try {
      const response = await apiClient.patch(`/api/v1/recipes/${id}`, partialData);

      // Bersihkan cache sebagian
      recipeByIdCache.delete(id);

      return response;
    } catch (error) {
      throw error;
    }
  }

  /**
   * Delete recipe
   */
  async deleteRecipe(id) {
    try {
      const response = await apiClient.delete(`/api/v1/recipes/${id}`);

      // Hapus cache setelah penghapusan
      recipeByIdCache.delete(id);
      recipeCache.clear();

      return response;
    } catch (error) {
      throw error;
    }
  }
}

export default new RecipeService();
