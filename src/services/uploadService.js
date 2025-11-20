// src/services/uploadService.js
import axios from 'axios';
import { BASE_URL } from '../config/api';
import { apiCache } from '../utils/apiCache'; // <-- IMPORT CACHE

class UploadService {
  /**
   * Upload recipe image to MinIO (dengan caching hasil upload)
   * @param {File} file - Image file to upload
   * @returns {Promise}
   */
  async uploadImage(file) {
    try {
      if (!file) throw new Error('No file provided');

      // Validasi tipe file
      const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
      if (!allowedTypes.includes(file.type)) {
        throw new Error('Invalid file type. Allowed: .jpg, .jpeg, .png, .webp');
      }

      // Validasi ukuran file (maks 5MB)
      const maxSize = 5 * 1024 * 1024;
      if (file.size > maxSize) {
        throw new Error('File size exceeds 5MB limit');
      }

      // 🔹 Cek apakah file ini sudah pernah diupload
      const cacheKey = `upload_${file.name}_${file.size}`;
      const cached = apiCache.get(cacheKey);
      if (cached) {
        console.log(`[CACHE HIT] ${cacheKey}`);
        return cached;
      }

      // Buat form data
      const formData = new FormData();
      formData.append('image', file);

      // Upload ke server
      const response = await axios.post(`${BASE_URL}/api/v1/upload`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
        timeout: 30000,
      });

      // 🔹 Simpan ke cache (berlaku 10 menit)
      apiCache.set(cacheKey, response.data, 10 * 60 * 1000);
      console.log(`[CACHE SET] ${cacheKey}`);

      return response.data;
    } catch (error) {
      throw error;
    }
  }
}

export default new UploadService();
