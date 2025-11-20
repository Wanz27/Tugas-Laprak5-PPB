// src/pages/ProfilePage.jsx
import { useState, useRef } from 'react';
import { useFavorites } from '../hooks/useFavorites';
import userService from '../services/userService';
import { Camera, Edit3, Loader, Clock, ChefHat, Heart, User } from 'lucide-react';
import ConfirmModal from '../components/modals/ConfirmModal';
// URL placeholder jika pengguna belum punya foto profil
const DEFAULT_AVATAR = 'https://avatar.vercel.sh/user.png?size=200';

// Komponen kecil untuk kartu resep (disederhanakan dari RecipeGrid)
function FavoriteRecipeCard({ recipe, onClick }) {
  // Tentukan warna berdasarkan kategori (seperti di RecipeDetail)
  const categoryColor = recipe.category === 'minuman' ? 'green' : 'blue';

  return (
    <div
      onClick={onClick}
      className="group relative bg-gradient-to-br from-white to-slate-50 rounded-2xl overflow-hidden shadow-md hover:shadow-2xl transition-all duration-300 cursor-pointer transform hover:-translate-y-2"
    >
      {/* Badge Kategori - Posisi Floating */}
      <div className="absolute top-4 right-4 z-20">
        <span
          className={`text-xs font-bold uppercase tracking-wide ${
            categoryColor === 'blue'
              ? 'text-white bg-gradient-to-r from-blue-500 to-blue-600'
              : 'text-white bg-gradient-to-r from-green-500 to-green-600'
          } px-4 py-2 rounded-full shadow-lg`}
        >
          {recipe.category}
        </span>
      </div>

      {/* Image Container */}
      <div className="relative h-56 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent z-10" />
        <img
          src={recipe.image_url}
          alt={recipe.name}
          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
        />
        
        {/* Star Icon Overlay */}
        <div className="absolute bottom-4 right-4 z-10">
          <div className="bg-white/90 backdrop-blur-sm p-2 rounded-full shadow-lg">
            <Heart className="w-5 h-5 text-red-500" fill="currentColor" />
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="p-5">
        <h3 className="font-bold text-slate-800 text-xl mb-4 line-clamp-2 group-hover:text-blue-600 transition-colors">
          {recipe.name}
        </h3>
        
        {/* Info Pills */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 bg-gradient-to-r from-blue-50 to-blue-100 px-4 py-2 rounded-xl border border-blue-200">
            <Clock className="w-4 h-4 text-blue-600" />
            <span className="font-semibold text-sm text-blue-700">{recipe.prep_time} mnt</span>
          </div>
          <div className="flex items-center gap-2 bg-gradient-to-r from-amber-50 to-amber-100 px-4 py-2 rounded-xl border border-amber-200">
            <ChefHat className="w-4 h-4 text-amber-600" />
            <span className="font-semibold text-sm text-amber-700 capitalize">{recipe.difficulty}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

// Komponen utama Profil page
export default function ProfilePage({ onRecipeClick }) {
  // State untuk data profil dari localStorage
  const [profile, setProfile] = useState(userService.getUserProfile() || { username: 'User', avatar: '', userId: '—' });
  
  // State untuk mode edit nama
  const [isEditingName, setIsEditingName] = useState(false);
  const [username, setUsername] = useState(profile.username);

  // State untuk ganti foto
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef(null);

  // Panggil hook untuk mengambil data resep favorit
  const {
    favorites,
    loading: favLoading,
    error: favError,
  } = useFavorites();

  // Handler
  const handleAvatarClick = () => {
    fileInputRef.current.click();
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    // Validasi tipe file
    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];
    if (!allowedTypes.includes(file.type)) {
      alert('Format file harus .jpg, .jpeg, .png, atau .webp');
      return;
    }

    // Validasi ukuran file (5MB)
    if (file.size > 5 * 1024 * 1024) {
      alert('Ukuran file maksimal 5MB');
      return;
    }

    setIsUploading(true);
    
    // Konversi file gambar ke Base64
    const reader = new FileReader();
    reader.onloadend = () => {
      const base64String = reader.result;
      
      // Panggil service untuk update avatar di localStorage
      const result = userService.updateAvatar(base64String);
      
      if (result.success) {
        setProfile(result.data); // Update state profil
      } else {
        alert('Gagal memperbarui foto: ' + result.message);
      }
      setIsUploading(false);
    };
    reader.onerror = () => {
      alert('Gagal membaca file gambar.');
      setIsUploading(false);
    };
    reader.readAsDataURL(file);
  };

  // simpan username baru
  const handleUsernameSave = () => {
    if (username.trim().length < 3) {
      alert('Nama pengguna minimal 3 karakter');
      return;
    }
    // Panggil service untuk update username
    const result = userService.updateUsername(username);
    if (result.success) {
      setProfile(result.data); // Update state profil
      setIsEditingName(false); // Keluar dari mode edit
    } else {
      alert('Gagal menyimpan nama: ' + result.message);
    }
  };

  // Render Tampilan
  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50 pb-20 md:pb-8">
      {/* Decorative Background Elements */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 left-0 w-96 h-96 bg-blue-300/20 rounded-full blur-3xl" />
        <div className="absolute bottom-0 right-0 w-96 h-96 bg-purple-300/20 rounded-full blur-3xl" />
      </div>

      <main className="relative max-w-7xl mx-auto px-4 md:px-8 py-8 md:py-12">
        
        {/*BAGIAN PROFIL PENGGUNA*/}
        <div className="max-w-4xl mx-auto mb-16">
          {/* Header Card - removed gradient outline, use shadow only */}
          <div className="relative bg-white rounded-3xl p-8 md:p-10 shadow-2xl">
            <div className="flex flex-col md:flex-row items-center md:items-start gap-8">
              
              {/* Avatar Section (removed gradient ring) */}
              <div className="relative flex-shrink-0">
                <div className="relative">
                  <img
                    src={profile.avatar || DEFAULT_AVATAR}
                    alt="Foto Profil"
                    className="relative w-36 h-36 rounded-full object-cover shadow-2xl"
                  />
                  <button
                    onClick={handleAvatarClick}
                    disabled={isUploading}
                    className="absolute -bottom-2 -right-2 w-12 h-12 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-full flex items-center justify-center shadow-lg hover:shadow-xl transition-all hover:scale-110 disabled:opacity-50"
                    title="Ganti Foto"
                  >
                    {isUploading ? (
                      <Loader className="w-5 h-5 animate-spin" />
                    ) : (
                      <Camera className="w-5 h-5" />
                    )}
                  </button>
                  <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleFileChange}
                    className="hidden"
                    accept="image/jpeg, image/png, image/webp"
                  />
                </div>
              </div>

              {/* Profile Info Section */}
              <div className="flex-1 text-center md:text-left w-full">
                {isEditingName ? (
                  // Mode Edit Nama
                  <div className="flex flex-col sm:flex-row items-center gap-3">
                    <input
                      type="text"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      className="flex-1 w-full px-5 py-3 border-2 border-purple-300 rounded-2xl focus:ring-2 focus:ring-purple-500 focus:border-transparent text-lg font-semibold"
                      placeholder="Masukkan nama baru..."
                    />
                    <div className="flex gap-2">
                      <button
                        onClick={handleUsernameSave}
                        className="px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-2xl hover:shadow-lg transform hover:scale-105 transition-all font-semibold"
                      >
                        Simpan
                      </button>
                      <button
                        onClick={() => setIsEditingName(false)}
                        className="px-6 py-3 bg-slate-200 text-slate-700 rounded-2xl hover:bg-slate-300 transition-all font-semibold"
                      >
                        Batal
                      </button>
                    </div>
                  </div>
                ) : (
                  // Mode Tampil Nama
                  <div className="space-y-3">
                    <div className="flex items-center justify-center md:justify-start gap-3">
                      <h1 className="text-4xl font-bold text-slate-900">
                        {profile.username}
                      </h1>
                      <button
                        onClick={() => {
                          setUsername(profile.username);
                          setIsEditingName(true);
                        }}
                        className="p-2 text-slate-400 hover:text-purple-600 hover:bg-purple-100 rounded-xl transition-all transform hover:scale-110"
                        title="Edit Nama"
                      >
                        <Edit3 className="w-5 h-5" />
                      </button>
                    </div>
                    
                    <div className="inline-flex items-center gap-2 bg-gradient-to-r from-slate-100 to-slate-200 px-4 py-2 rounded-full">
                      <User className="w-4 h-4 text-slate-600" />
                      <p className="text-sm text-slate-600 font-mono font-medium">
                        ID: {profile.userId}
                      </p>
                    </div>
                  </div>
                )}

                {/* Stats Section - REMOVED (Favorit & Chef Level hidden) */}
              </div>
            </div>
          </div>
        </div>

        {/*BAGIAN RESEP FAVORIT*/}
        <div className="max-w-7xl mx-auto">
          {/* Section Header - removed heart logo */}
          <div className="flex items-center justify-between mb-10">
            <div className="flex items-center gap-4">
              <div>
                <h2 className="text-4xl font-bold text-slate-800">
                  Resep Favorit
                </h2>
                <p className="text-slate-600 mt-1">
                  Koleksi resep pilihan Anda
                </p>
              </div>
            </div>
          </div>

          {/* Tampilan Loading */}
          {favLoading && (
            <div className="text-center py-20">
              <div className="relative inline-block">
                <div className="absolute inset-0 bg-blue-400 rounded-full blur-xl opacity-50 animate-pulse" />
                <Loader className="relative w-16 h-16 text-blue-600 animate-spin mx-auto" />
              </div>
              <p className="mt-6 text-slate-600 text-lg font-medium">Memuat resep favorit...</p>
            </div>
          )}

          {/* Tampilan Error */}
          {favError && (
            <div className="text-center py-16 bg-gradient-to-br from-red-50 to-red-100 border-2 border-red-200 rounded-3xl p-8 shadow-lg">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-red-200 rounded-full mb-4">
                <span className="text-3xl">⚠️</span>
              </div>
              <p className="text-red-700 font-bold text-xl mb-2">Terjadi Kesalahan</p>
              <p className="text-red-600">{favError}</p>
            </div>
          )}

          {/* Tampilan Konten */}
          {!favLoading && !favError && (
            <>
              {favorites.length === 0 ? (
                // Tampilan Jika Favorit Kosong (removed heart illustration)
                <div className="text-center py-20 bg-gradient-to-br from-slate-50 to-slate-100 rounded-3xl p-12 shadow-lg border border-slate-200">
                  <h3 className="text-3xl font-bold text-slate-700 mb-3">
                    Belum Ada Favorit
                  </h3>
                  <p className="text-slate-500 text-lg max-w-md mx-auto">
                    Mulai tambahkan resep favorit Anda dengan menekan tombol ❤️ pada resep yang Anda suka!
                  </p>
                </div>
              ) : (
                // Tampilan Grid Resep Favorit
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                  {favorites.map((recipe) => (
                    <FavoriteRecipeCard
                      key={recipe.id}
                      recipe={recipe}
                      onClick={() => onRecipeClick(recipe.id, recipe.category)}
                    />
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </main>
    </div>
  );
}
