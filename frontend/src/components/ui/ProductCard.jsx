import { Link } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faStar, faStarHalfAlt, faHeart, faEye } from '@fortawesome/free-solid-svg-icons';

function Stars({ rating }) {
  const fullStars = Math.floor(rating);
  const hasHalfStar = rating % 1 >= 0.5;
  
  return (
    <span className="stars" style={{ display: 'inline-flex', gap: 2 }}>
      {[...Array(5)].map((_, i) => {
        if (i < fullStars) {
          return <FontAwesomeIcon key={i} icon={faStar} style={{ color: '#F4A621' }} />;
        } else if (i === fullStars && hasHalfStar) {
          return <FontAwesomeIcon key={i} icon={faStarHalfAlt} style={{ color: '#F4A621' }} />;
        } else {
          return <FontAwesomeIcon key={i} icon={faStar} style={{ color: '#E2E6EE' }} />;
        }
      })}
    </span>
  );
}

function formatKES(price) {
  return `KES ${price.toLocaleString()}`;
}

function savePct(price, original) {
  if (!original || original <= price) return null;
  return Math.round(((original - price) / original) * 100);
}

export default function ProductCard({ product }) {
  const { addToCart, toggleWishlist, wishlist } = useApp();
  const isWished = wishlist.includes(product.id);
  const pct = savePct(product.price, product.originalPrice);

  return (
    <div className="product-card">
      <Link to={`/products/${product.id}`} className="product-card-image">
        <img
          src={product.image}
          alt={product.name}
          loading="lazy"
          onError={e => { e.target.src = 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=500&q=80'; }}
        />
        <div className="product-card-badges">
          {product.isSale && pct && <span className="badge badge-sale">-{pct}%</span>}
          {product.isNew && <span className="badge badge-new">New</span>}
        </div>
        <button
          className={`product-card-wishlist btn-icon ${isWished ? 'active' : ''}`}
          onClick={e => { e.preventDefault(); toggleWishlist(product.id); }}
          aria-label={isWished ? 'Remove from wishlist' : 'Add to wishlist'}
          style={{ background: 'rgba(255,255,255,0.92)', backdropFilter: 'blur(4px)' }}
        >
          <FontAwesomeIcon icon={faHeart} style={{ color: isWished ? '#FF6B2B' : '#A8B2C4' }} />
        </button>
      </Link>

      <div className="product-card-body">
        <div className="product-card-category">{product.category.replace(/-/g, ' ')}</div>
        <Link to={`/products/${product.id}`} className="product-card-name">{product.name}</Link>
        <div className="product-card-rating">
          <Stars rating={product.rating} />
          <span>({product.reviews})</span>
        </div>
        <div className="product-card-price">
          <span className="price-current">{formatKES(product.price)}</span>
          {product.originalPrice && <span className="price-original">{formatKES(product.originalPrice)}</span>}
          {pct && <span className="price-save">Save {pct}%</span>}
        </div>
        <div className="product-card-actions">
          <button
            className="btn btn-primary"
            style={{ fontSize: 13, padding: '8px 14px' }}
            onClick={() => addToCart(product)}
            disabled={!product.inStock}
          >
            {product.inStock ? '+ Add to Cart' : 'Out of Stock'}
          </button>
          <Link to={`/products/${product.id}`} className="btn-icon" title="View details" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <FontAwesomeIcon icon={faEye} />
          </Link>
        </div>
      </div>
    </div>
  );
}

export { formatKES, Stars };