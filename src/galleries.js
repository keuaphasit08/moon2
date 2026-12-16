import { matchesCategory } from './catalog';

const originalHeroProducts = [1, 25, 18, 4];
const portfolioProducts = [3, 9, 17, 24, 34, 36];

function defaultHeroProducts(products) {
  const visibleProducts = products.filter(product => product.visible !== false && product.image && product.name?.trim());
  const pick = (category, preferredId) => {
    const candidates = visibleProducts.filter(product => matchesCategory(product, category));
    return (candidates.find(product => product.id === preferredId) ?? candidates[0])?.id;
  };

  return [
    pick('กระเป๋า', 34),
    pick('เสื้อผ้าและเครื่องแต่งกาย') ?? pick('หมวก', 1102),
    pick('ร่ม', 1609),
    pick('แก้วน้ำและกระบอกน้ำ', 1201),
  ].filter(id => id != null);
}

export function galleryEntries(site, section) {
  const saved = site.galleries?.[section];
  const isOriginalHero = section === 'hero' && saved?.length === originalHeroProducts.length &&
    saved.every((entry, index) => entry.productId === originalHeroProducts[index] &&
      entry.id === `product-${entry.productId}` && Object.keys(entry).length === 2);
  if (saved && !isOriginalHero) return saved;

  const productIds = section === 'hero' ? defaultHeroProducts(site.products) : portfolioProducts;
  return productIds.map(productId => ({
    id: `product-${productId}`,
    productId,
  }));
}

export function galleryImages(site, section) {
  const products = new Map(site.products.map(product => [product.id, product]));
  return galleryEntries(site, section).flatMap(entry => {
    const product = products.get(entry.productId);
    if (entry.visible === false || (entry.productId != null && (!product || product.visible === false))) return [];
    const image = entry.image || product?.image;
    const name = entry.name?.trim() || product?.name;
    return image && name ? [{ id: entry.id, image, name, category: entry.category?.trim() || product?.category }] : [];
  });
}
