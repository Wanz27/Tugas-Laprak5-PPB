// src/pages/MinumanPage.jsx
import { useState } from 'react';
import { useRecipes } from '../hooks/useRecipes';
import RecipeGrid from '../components/minuman/RecipeGrid';
import AdvancedFilter from '../components/common/AdvancedFilter';
import { Coffee, Droplets, Sparkles } from 'lucide-react';

export default function MinumanPage({ onRecipeClick }) {
  const [searchQuery, setSearchQuery] = useState('');
  const [filters, setFilters] = useState({
    difficulty: '',
    sortBy: 'created_at',
    order: 'desc',
    prepTimeMax: '',
  });
  const [page, setPage] = useState(1);

  // Fetch recipes from API with all filters
  const { recipes, loading, error, pagination, refetch } = useRecipes({
    category: 'minuman',
    search: searchQuery || undefined,
    difficulty: filters.difficulty || undefined,
    page,
    limit: 12,
    sort_by: filters.sortBy,
    order: filters.order
  });

  const handleSearchChange = (query) => {
    setSearchQuery(query);
    setPage(1); // Reset to first page on search
  };

  const handleFilterChange = (newFilters) => {
    setFilters(newFilters);
    setPage(1); // Reset to first page on filter change
  };

  // Client-side filter for prep time (since API might not support it)
  const filteredRecipes = filters.prepTimeMax
    ? recipes.filter(recipe => recipe.prep_time <= parseInt(filters.prepTimeMax))
    : recipes;

  return (
    <div className="min-h-screen bg-gradient-to-br from-cyan-200 pb-20 md:pb-8 relative overflow-hidden">
      {/* Decorative Background Elements */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 right-10 w-72 h-72 bg-cyan-200/30 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-20 left-10 w-96 h-96 bg-teal-200/30 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }} />
        <div className="absolute top-1/2 right-1/3 w-64 h-64 bg-emerald-200/20 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '2s' }} />
      </div>

      <main className="relative max-w-7xl mx-auto px-4 md:px-8 py-8 md:py-12">
        {/* Header Section */}
        <div className="mb-12 text-center">

          {/* Title with Gradient */}
          <h1 className="text-4xl md:text-6xl font-bold mb-4 bg-gradient-to-r from-cyan-600 via-teal-600 to-emerald-600 bg-clip-text text-transparent">
            🍼 Resep Minuman 🍼
          </h1>
          
          {/* Subtitle with Icon */}
          <div className="flex items-center justify-center gap-2 text-slate-600 text-lg max-w-2xl mx-auto">
            <p>Haus pengen minum</p>
          </div>

          {/* Stats Badge */}
          {!loading && pagination && (
            <div className="mt-6 inline-flex items-center gap-2 bg-white/80 backdrop-blur-sm px-6 py-3 rounded-full border border-teal-200">
              <span className="text-2xl">🥤</span>
              <span className="font-bold text-teal-700">{pagination.total}</span>
              <span className="text-slate-600">Resep Tersedia</span>
            </div>
          )}
        </div>

        {/* Advanced Filter */}
        <div className="mb-10">
          <AdvancedFilter
            onSearchChange={handleSearchChange}
            onFilterChange={handleFilterChange}
            initialFilters={{ ...filters, search: searchQuery }}
          />
        </div>

        {/* Loading State */}
        {loading && (
          <div className="text-center py-20">
            <div className="relative inline-block">
              <div className="absolute inset-0 bg-teal-400 rounded-full blur-2xl opacity-50 animate-pulse" />
              <div className="relative animate-spin rounded-full h-16 w-16 border-4 border-teal-200 border-t-teal-600 mx-auto"></div>
            </div>
            <p className="mt-6 text-slate-700 text-lg font-medium flex items-center justify-center gap-2">
              <Droplets className="w-5 h-5 animate-bounce" />
              Menyiapkan resep segar untuk Anda...
            </p>
          </div>
        )}

        {/* Error State */}
        {error && (
          <div className="text-center py-16">
            <div className="max-w-md mx-auto bg-gradient-to-br from-red-50 to-red-100 border-2 border-red-300 rounded-3xl p-8 shadow-xl">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-red-200 rounded-full mb-4">
                <span className="text-4xl">😕</span>
              </div>
              <p className="text-red-700 font-bold text-xl mb-2">Oops! Terjadi Kesalahan</p>
              <p className="text-red-600 mb-6">{error}</p>
              <button
                onClick={refetch}
                className="px-6 py-3 bg-gradient-to-r from-red-600 to-red-700 text-white rounded-2xl hover:shadow-lg transform hover:scale-105 transition-all font-semibold"
              >
                🔄 Coba Lagi
              </button>
            </div>
          </div>
        )}

        {/* Recipes Grid */}
        {!loading && !error && (
          <>
            {filteredRecipes.length === 0 ? (
              <div className="text-center py-20">
                <div className="max-w-md mx-auto bg-white/80 backdrop-blur-sm rounded-3xl p-12 shadow-xl border border-teal-200">
                  <div className="inline-flex items-center justify-center w-24 h-24 bg-gradient-to-br from-cyan-100 to-teal-200 rounded-full mb-6">
                    <span className="text-5xl">🔍</span>
                  </div>
                  <p className="text-slate-700 text-2xl font-bold mb-3">
                    Tidak Ada Resep Ditemukan
                  </p>
                  <p className="text-slate-500 text-lg">
                    Coba ubah filter atau kata kunci pencarian
                  </p>
                </div>
              </div>
            ) : (
              <RecipeGrid recipes={filteredRecipes} onRecipeClick={onRecipeClick} />
            )}

            {/* Pagination */}
            {/* Pagination */}
{pagination && (() => {
  // debug: log shape pagination ke console devtools (hapus setelah fix)
  console.log("MinumanPage pagination:", pagination);

  // Safety: read numeric values and provide fallbacks
  const limit = 12; // harus sama dengan limit yang dikirim ke useRecipes
  const totalItems = Number(pagination.total ?? 0);
  // prefer explicit total_pages jika ada, fallback hasil perhitungan
  const totalPagesFromApi = pagination.total_pages !== undefined ? Number(pagination.total_pages) : undefined;
  const total_pages = Number.isFinite(totalPagesFromApi) && !Number.isNaN(totalPagesFromApi)
    ? totalPagesFromApi
    : Math.max(1, Math.ceil(totalItems / limit));

  if (total_pages <= 1) {
    // Tidak perlu render pagination jika hanya 1 halaman
    return null;
  }

  const current = Number(page) || 1;

  // Helper to build page list with ellipsis (same logic seperti di MakananPage)
  const buildRange = () => {
    const total = total_pages;
    const range = [];
    if (total <= 9) {
      for (let i = 1; i <= total; i++) range.push(i);
    } else {
      range.push(1, 2);
      const left = Math.max(3, current - 1);
      const right = Math.min(total - 2, current + 1);

      if (left > 3) range.push('left-ellipsis');
      for (let i = left; i <= right; i++) range.push(i);
      if (right < total - 2) range.push('right-ellipsis');

      range.push(total - 1, total);
    }
    return range;
  };

  const pages = buildRange();

  return (
    <div className="mt-16 flex flex-col md:flex-row items-center justify-center gap-4">
      {/* Prev */}
      <button
        onClick={() => setPage(p => Math.max(1, p - 1))}
        disabled={current === 1}
        className="group px-4 py-2 bg-white/90 backdrop-blur-sm border-2 border-teal-200 rounded-2xl hover:bg-gradient-to-r hover:from-cyan-500 hover:to-teal-500 hover:text-white hover:border-transparent disabled:opacity-40 disabled:cursor-not-allowed transition-all font-semibold text-slate-700 shadow-lg hover:shadow-xl"
      >
        ← Prev
      </button>

      {/* Page buttons */}
      <div className="flex items-center gap-2">
        {pages.map((p, idx) => {
          if (p === 'left-ellipsis' || p === 'right-ellipsis') {
            return (
              <span key={idx} className="px-3 py-2 text-slate-500 select-none">…</span>
            );
          }
          const isActive = p === current;
          return (
            <button
              key={p}
              onClick={() => setPage(p)}
              aria-current={isActive ? 'page' : undefined}
              className={`px-4 py-2 rounded-lg border-2 transition font-semibold ${
                isActive
                  ? 'bg-gradient-to-r from-cyan-500 to-emerald-500 text-white border-transparent shadow-lg'
                  : 'bg-white/90 border-teal-200 text-slate-700 hover:shadow-md'
              }`}
            >
              {p}
            </button>
          );
        })}
      </div>

      {/* Next */}
      <button
        onClick={() => setPage(p => Math.min(total_pages, p + 1))}
        disabled={current === total_pages}
        className="group px-4 py-2 bg-white/90 backdrop-blur-sm border-2 border-teal-200 rounded-2xl hover:bg-gradient-to-r hover:from-cyan-500 hover:to-teal-500 hover:text-white hover:border-transparent disabled:opacity-40 disabled:cursor-not-allowed transition-all font-semibold text-slate-700 shadow-lg hover:shadow-xl"
      >
        Next →
      </button>
    </div>
  );
})()}


          </>
        )}
      </main>
    </div>
  );
}