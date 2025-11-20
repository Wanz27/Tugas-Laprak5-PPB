import { apiClient } from '../config/api';

// Cache untuk daftar favorit per user
const favoritesCache = new Map();

class FavoriteService {
  /**
   * Get all favorite recipes by user identifier
   * @param {string} userIdentifier - User identifier
   */
  async getFavorites(userIdentifier) {
    // Cek cache
    if (favoritesCache.has(userIdentifier)) {
      console.log(`📦 Mengambil favorit user ${userIdentifier} dari cache`);
      return favoritesCache.get(userIdentifier);
    }

    try {
      console.log(`🌐 Fetch favorit user ${userIdentifier} dari API`);
      const response = await apiClient.get('/api/v1/favorites', {
        params: { user_identifier: userIdentifier },
      });

      // Simpan ke cache
      favoritesCache.set(userIdentifier, response);
      return response;
    } catch (error) {
      throw error;
    }
  }

  /**
   * Toggle favorite (add if not exists, remove if exists)
   * @param {Object} data - Favorite data
   */
  async toggleFavorite(data) {
    try {
      const response = await apiClient.post('/api/v1/favorites/toggle', data);

      // Karena daftar favorit berubah, hapus cache user terkait
      favoritesCache.delete(data.user_identifier);

      return response;
    } catch (error) {
      throw error;
    }
  }
}

export default new FavoriteService();
