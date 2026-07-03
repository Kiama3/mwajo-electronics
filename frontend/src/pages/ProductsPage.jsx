import { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { api } from '../utils/api';
import ProductCard from '../components/ui/ProductCard';

const CATEGORIES = [
  { value: '', label: 'All Categories' },
  { value: 'fridges-freezers', label: 'Fridges & Freezers' },
  { value: 'cookers', label: 'Cookers' },
  { value: 'washing-drying', label: 'Washing & Drying' },
  { value: 'small-kitchen', label: 'Small Kitchen Appliances' },
  { value: 'cooling-heating', label: 'Cooling & Heating' },
  { value: 'small-home', label: 'Small Home Appliances' },
  { value: 'water-appliances', label: 'Water Appliances' }
];

const SORT_OPTIONS = [
  { value: '', label: 'Featured' },
  { value: 'price-asc', label: 'Price: Low to High' },
  { value: 'price-desc', label: 'Price: High to Low' },
  { value: 'rating', label: 'Best Rated' },
  { value: 'newest', label: 'Newest First' }
];

export default function ProductsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [total, setTotal] = useState(0);
  const [pages, setPages] = useState(1);
  const [loading, setLoading] = useState(true);

  const category = searchParams.get('category') || '';
  const search = searchParams.get('search') || '';
  const sort = searchParams.get('sort') || '';
  const sale = searchParams.get('sale') || '';
  const featured = searchParams.get('featured') || '';
  const page = Number(searchParams.get('page') || 1);

  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');

  const load = useCallback(() => {
    setLoading(true);
    const params = { page, limit: 12 };
    if (category) params.category = category;
    if (search) params.search = search;
    if (sort) params.sort = sort;
    if (sale) params.sale = sale;
    if (featured) params.featured = featured;
    if (minPrice) params.minPrice = minPrice;
    if (maxPrice) params.maxPrice = maxPrice;

    api.getProducts(params)
      .then(data => { setProducts(data.products); setTotal(data.total); setPages(data.pages); })
      .finally(() => setLoading(false));
  }, [category, search, sort, sale, featured, page, minPrice, maxPrice]);

  useEffect(() => { load(); }, [load]);

  function setParam(key, value) {
    const next = new URLSearchParams(searchParams);
    if (value) next.set(key, value); else next.delete(key);
    next.delete('page');
    setSearchParams(next);
  }

  function setPage(p) {
    const next = new URLSearchParams(searchParams);
    next.set('page', p);
    setSearchParams(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  const pageTitle = search ? `Search: "${search}"` : category ? CATEGORIES.find(c => c.value === category)?.label : sale ? '🔥 Hot Deals' : featured ? 'Featured Products' : 'All Products';

  return (
    <main className="container fade-up" style={{ paddingTop: 28, paddingBottom: 56 }}>
      <div style={{ display: 'flex', gap: 32 }}>
        {/* Sidebar Filters */}
        <aside style={{ width: 240, flexShrink: 0 }}>
          <div style={{ background: '#fff', border: '1px solid var(--border)', borderRadius: 14, overflow: 'hidden', position: 'sticky', top: 120 }}>
            <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border)', background: 'var(--navy)' }}>
              <h3 style={{ fontSize: 14, fontWeight: 700, color: '#fff' }}>Filters</h3>
            </div>

            {/* Category */}
            <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border)' }}>
              <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 12 }}>Category</div>
              {CATEGORIES.map(cat => (
                <button key={cat.value} onClick={() => setParam('category', cat.value)}
                  style={{
                    display: 'block', width: '100%', textAlign: 'left',
                    padding: '7px 10px', fontSize: 13, borderRadius: 6, border: 'none', cursor: 'pointer',
                    background: category === cat.value ? 'var(--orange-pale)' : 'none',
                    color: category === cat.value ? 'var(--orange)' : 'var(--text-primary)',
                    fontWeight: category === cat.value ? 600 : 400,
                    transition: 'all 0.15s'
                  }}
                >{cat.label}</button>
              ))}
            </div>

            {/* Price Range */}
            <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border)' }}>
              <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 12 }}>Price Range (KES)</div>
              <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                <input type="number" placeholder="Min" value={minPrice} onChange={e => setMinPrice(e.target.value)}
                  className="form-input" style={{ width: '100%', height: 36, fontSize: 13 }} />
                <span style={{ color: 'var(--text-muted)', flexShrink: 0 }}>–</span>
                <input type="number" placeholder="Max" value={maxPrice} onChange={e => setMaxPrice(e.target.value)}
                  className="form-input" style={{ width: '100%', height: 36, fontSize: 13 }} />
              </div>
              <button onClick={load} className="btn btn-primary" style={{ width: '100%', marginTop: 10, padding: '8px', fontSize: 13 }}>Apply</button>
            </div>

            {/* Quick Filters */}
            <div style={{ padding: '16px 20px' }}>
              <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 12 }}>Quick Filters</div>
              {[
                { label: '🔥 On Sale', key: 'sale', value: 'true', active: sale === 'true' },
                { label: '⭐ Featured', key: 'featured', value: 'true', active: featured === 'true' }
              ].map(f => (
                <button key={f.key} onClick={() => setParam(f.key, f.active ? '' : f.value)}
                  style={{
                    display: 'block', width: '100%', textAlign: 'left',
                    padding: '7px 10px', fontSize: 13, borderRadius: 6, border: '1.5px solid',
                    borderColor: f.active ? 'var(--orange)' : 'var(--border)',
                    background: f.active ? 'var(--orange-pale)' : 'none',
                    color: f.active ? 'var(--orange)' : 'var(--text-primary)',
                    fontWeight: f.active ? 600 : 400,
                    cursor: 'pointer', marginBottom: 6, transition: 'all 0.15s'
                  }}
                >{f.label}</button>
              ))}
            </div>
          </div>
        </aside>

        {/* Products area */}
        <div style={{ flex: 1 }}>
          {/* Toolbar */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24, gap: 16, flexWrap: 'wrap' }}>
            <div>
              <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 24, fontWeight: 800, color: 'var(--navy)' }}>{pageTitle}</h1>
              {!loading && <p style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 2 }}>{total} product{total !== 1 ? 's' : ''} found</p>}
            </div>
            <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
              <label style={{ fontSize: 13, color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>Sort by:</label>
              <select value={sort} onChange={e => setParam('sort', e.target.value)}
                className="form-input" style={{ height: 38, fontSize: 13, width: 'auto', paddingRight: 32 }}>
                {SORT_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
              </select>
            </div>
          </div>

          {/* Active filter pills */}
          {(category || search || sale || featured) && (
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 20 }}>
              {category && <FilterPill label={CATEGORIES.find(c => c.value === category)?.label} onRemove={() => setParam('category', '')} />}
              {search && <FilterPill label={`"${search}"`} onRemove={() => setParam('search', '')} />}
              {sale && <FilterPill label="On Sale" onRemove={() => setParam('sale', '')} />}
              {featured && <FilterPill label="Featured" onRemove={() => setParam('featured', '')} />}
              <button onClick={() => setSearchParams({})} style={{ fontSize: 12, color: 'var(--danger)', background: 'none', border: 'none', cursor: 'pointer', padding: '4px 8px' }}>Clear all</button>
            </div>
          )}

          {/* Grid */}
          {loading ? (
            <div className="products-grid">
              {Array(12).fill(0).map((_, i) => (
                <div key={i} style={{ borderRadius: 16, overflow: 'hidden', background: '#fff', border: '1px solid var(--border)' }}>
                  <div className="skeleton" style={{ height: 200 }} />
                  <div style={{ padding: 16 }}>
                    <div className="skeleton" style={{ height: 12, marginBottom: 8, width: '50%' }} />
                    <div className="skeleton" style={{ height: 14, marginBottom: 12 }} />
                    <div className="skeleton" style={{ height: 18, width: '40%' }} />
                  </div>
                </div>
              ))}
            </div>
          ) : products.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '80px 0' }}>
              <div style={{ fontSize: 64, marginBottom: 16 }}>🔍</div>
              <h3 style={{ fontSize: 20, fontWeight: 700, marginBottom: 8 }}>No products found</h3>
              <p style={{ color: 'var(--text-muted)' }}>Try adjusting your filters or search term</p>
            </div>
          ) : (
            <>
              <div className="products-grid">
                {products.map(p => <ProductCard key={p.id} product={p} />)}
              </div>

              {/* Pagination */}
              {pages > 1 && (
                <div style={{ display: 'flex', gap: 8, justifyContent: 'center', marginTop: 40 }}>
                  {page > 1 && <button onClick={() => setPage(page - 1)} className="btn btn-secondary" style={{ fontSize: 13 }}>← Prev</button>}
                  {Array.from({ length: pages }, (_, i) => i + 1).map(p => (
                    <button key={p} onClick={() => setPage(p)}
                      className={`btn ${p === page ? 'btn-primary' : 'btn-secondary'}`}
                      style={{ width: 40, padding: 0, fontSize: 14 }}>{p}</button>
                  ))}
                  {page < pages && <button onClick={() => setPage(page + 1)} className="btn btn-secondary" style={{ fontSize: 13 }}>Next →</button>}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </main>
  );
}

function FilterPill({ label, onRemove }) {
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', gap: 6,
      padding: '4px 10px', borderRadius: 20,
      background: 'var(--orange-pale)', border: '1px solid var(--orange)',
      fontSize: 12, fontWeight: 600, color: 'var(--orange)'
    }}>
      {label}
      <button onClick={onRemove} style={{ background: 'none', border: 'none', color: 'var(--orange)', cursor: 'pointer', fontSize: 14, lineHeight: 1, padding: 0 }}>×</button>
    </span>
  );
}
