const originalProducts = {
  hero: [1, 25, 18, 4],
  portfolio: [3, 9, 17, 24, 34, 36],
};

export function galleryEntries(site, section) {
  return site.galleries?.[section] ?? originalProducts[section].map(productId => ({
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
