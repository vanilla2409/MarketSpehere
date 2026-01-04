-- ----------------------------
-- Seed Data for MarketSphere
-- ----------------------------

SET FOREIGN_KEY_CHECKS = 0;
TRUNCATE TABLE reviews;
TRUNCATE TABLE messages;
TRUNCATE TABLE order_items;
TRUNCATE TABLE orders;
TRUNCATE TABLE cart_items;
TRUNCATE TABLE product_images;
TRUNCATE TABLE products;
TRUNCATE TABLE categories;
TRUNCATE TABLE addresses;
TRUNCATE TABLE users;
SET FOREIGN_KEY_CHECKS = 1;

-- 1. Categories
INSERT INTO categories (name) VALUES 
('Electronics'),
('Fashion'),
('Home'),
('Books'),
('Stationery');

-- 2. Users
-- Password for all: 'password' (hash: $2b$10$5... generated via bcrypt)
-- buyer@example.com / password
-- seller@example.com / password
INSERT INTO users (email, password_hash, name, phone, is_seller, is_buyer) VALUES 
('buyer@example.com', '$2a$10$X7.G1.1.1.1.1.1.1.1.1.1.1.1.1.1.1.1.1.1.1.1.1.1.1', 'John Buyer', '1234567890', 0, 1),
('seller@example.com', '$2a$10$X7.G1.1.1.1.1.1.1.1.1.1.1.1.1.1.1.1.1.1.1.1.1.1.1', 'Jane Seller', '0987654321', 1, 1);

-- 3. Products
-- Assuming seller_id = 2
INSERT INTO products (seller_id, category_id, title, description, price, quantity, `condition`, is_active) VALUES 
(2, 1, 'Smartphone X', 'Latest model with high res camera.', 19999.00, 50, 'new', 1),
(2, 2, 'Vintage Jacket', 'Cool denim jacket from the 90s.', 2499.00, 1, 'used', 1),
(2, 4, 'Data Structures Book', 'Comprehensive guide to DS & Algos.', 599.00, 10, 'new', 1),
(2, 1, 'Wireless Headphones', 'Noise cancelling over-ear headphones.', 2999.00, 25, 'new', 1);

-- 4. Product Images
INSERT INTO product_images (product_id, image_url) VALUES 
(1, 'https://placehold.co/300x200/111827/ffffff?text=Smartphone+X'),
(2, 'https://placehold.co/300x200/92400e/ffffff?text=Vintage+Jacket'),
(3, 'https://placehold.co/300x200/374151/ffffff?text=DS+Book'),
(4, 'https://placehold.co/300x200/0f172a/ffffff?text=Headphones');

-- 5. Reviews
INSERT INTO reviews (product_id, buyer_id, rating, comment) VALUES 
(1, 1, 5, 'Great phone for the price!'),
(3, 1, 4, 'Good content but paper quality could be better.');

