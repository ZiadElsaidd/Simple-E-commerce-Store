const db = require('../config/database');

function getProducts(req, res) {
  try {
    const { category, search, sort, minPrice, maxPrice, badge } = req.query;

    let query = 'SELECT * FROM products WHERE 1=1';
    const params = [];

    if (category && category !== 'All') {
      query += ' AND category = ?';
      params.push(category);
    }

    if (search && search.trim() !== '') {
      query += ' AND (LOWER(name) LIKE ? OR LOWER(description) LIKE ? OR LOWER(category) LIKE ?)';
      const term = `%${search.trim().toLowerCase()}%`;
      params.push(term, term, term);
    }

    if (badge && badge !== 'All') {
      query += ' AND badge = ?';
      params.push(badge);
    }

    if (minPrice) {
      query += ' AND price >= ?';
      params.push(parseFloat(minPrice));
    }

    if (maxPrice) {
      query += ' AND price <= ?';
      params.push(parseFloat(maxPrice));
    }

    // Sorting
    switch (sort) {
      case 'price_asc':
        query += ' ORDER BY price ASC';
        break;
      case 'price_desc':
        query += ' ORDER BY price DESC';
        break;
      case 'rating':
        query += ' ORDER BY rating DESC';
        break;
      case 'reviews':
        query += ' ORDER BY reviews_count DESC';
        break;
      case 'newest':
      default:
        query += ' ORDER BY id DESC';
        break;
    }

    const products = db.prepare(query).all(...params);

    const formatted = products.map(p => ({
      ...p,
      images_gallery: p.images_gallery ? JSON.parse(p.images_gallery) : [p.image],
      features: p.features ? JSON.parse(p.features) : []
    }));

    res.json({
      success: true,
      count: formatted.length,
      products: formatted
    });
  } catch (error) {
    console.error('Get products error:', error);
    res.status(500).json({ success: false, message: 'Failed to retrieve products' });
  }
}

function getProductById(req, res) {
  try {
    const { id } = req.params;
    const product = db.prepare('SELECT * FROM products WHERE id = ?').get(id);

    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    const formatted = {
      ...product,
      images_gallery: product.images_gallery ? JSON.parse(product.images_gallery) : [product.image],
      features: product.features ? JSON.parse(product.features) : []
    };

    // Get related products from same category
    const related = db.prepare('SELECT * FROM products WHERE category = ? AND id != ? LIMIT 4').all(product.category, product.id);
    const relatedFormatted = related.map(r => ({
      ...r,
      images_gallery: r.images_gallery ? JSON.parse(r.images_gallery) : [r.image],
      features: r.features ? JSON.parse(r.features) : []
    }));

    res.json({
      success: true,
      product: formatted,
      related: relatedFormatted
    });
  } catch (error) {
    console.error('Get product by ID error:', error);
    res.status(500).json({ success: false, message: 'Failed to retrieve product details' });
  }
}

function getCategories(req, res) {
  try {
    const rows = db.prepare(`
      SELECT category, COUNT(*) as count 
      FROM products 
      GROUP BY category 
      ORDER BY count DESC
    `).all();

    res.json({
      success: true,
      categories: rows
    });
  } catch (error) {
    console.error('Get categories error:', error);
    res.status(500).json({ success: false, message: 'Failed to retrieve categories' });
  }
}

module.exports = {
  getProducts,
  getProductById,
  getCategories
};
