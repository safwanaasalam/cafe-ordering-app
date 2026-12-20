-- Serviceable delivery pincodes (idempotent)
insert into service_pincodes (pincode, area_name)
values
  ('683104', 'Kalamassery'),
  ('682021', 'Kakkanad'),
  ('682024', 'Edappally')
on conflict (pincode) do nothing;

-- Menu items (idempotent by name)
insert into menu_items (name, category, description, price, image_url, is_active)
select v.name, v.category, v.description, v.price, v.image_url, v.is_active
from (
  values
    -- Hot Beverages
    ('Americano', 'Hot Beverages', 'A bold espresso diluted with hot water for a smooth, rich coffe', 110.00, '/menu/americano.jpg', true),
    ('Cappuccino', 'Hot Beverages', 'Rich espresso topped with steamed milk and a thick layer of creamy foam.', 140.00, '/menu/cappuccino.jpg', true),
    ('Caramel Latte', 'Hot Beverages', 'Smooth espresso blended with steamed milk and sweet caramel syrup.', 160.00, '/menu/caramel-latte.jpg', true),
    ('Coffee', 'Hot Beverages', 'Classic freshly brewed hot milk coffee.', 50.00, '/menu/coffee.jpg', true),
    ('Hot Chocolate', 'Hot Beverages', 'Creamy melted chocolate mixed with warm milk for a comforting treat.', 150.00, '/menu/hot-chocolate.jpg', true),
    ('Masala Chai', 'Hot Beverages', 'Traditional Indian tea brewed with milk and aromatic spices.', 60.00, '/menu/masala-chai.jpg', true),
    ('Tea', 'Hot Beverages', 'Classic freshly brewed hot tea.', 40.00, '/menu/tea.jpg', true),

    -- Cold Beverages
    ('Cold Coffee', 'Cold Beverages', 'Iced and creamy', 140.00, '/menu/cold-coffee.jpg', false),
    ('Iced Matcha Latte', 'Cold Beverages', 'Earthy Japanese matcha blended with cold, creamy milk.', 190.00, '/menu/iced-matcha-latte.jpg', true),
    ('Iced Mocha', 'Cold Beverages', 'A refreshing blend of espresso, chocolate, and chilled milk.', 170.00, '/menu/iced-mocha.jpg', true),
    ('Iced Spanish Latte', 'Cold Beverages', 'Chilled espresso mixed with milk and condensed milk.', 180.00, '/menu/iced-spanish-latte.jpg', true),
    ('Mint Mojito', 'Cold Beverages', 'A fizzy combination of fresh lime, mint, and sparkling soda.', 130.00, '/menu/mint-mojito.jpg', true),
    ('Strawberry Milkshake', 'Cold Beverages', 'Thick and creamy milkshake blended with sweet strawberry flavour.', 160.00, '/menu/strawberry-milkshake.jpg', true),

    -- Snacks
    ('Chicken Nuggets', 'Snacks', 'Bite-sized crispy chicken pieces served with a dipping sauce.', 160.00, 'https://images.unsplash.com/photo-1562967914-608f82629710?w=600', true),
    ('French Fries', 'Snacks', 'Crispy and salted', 90.00, '/menu/french-fries.jpg', true),
    ('Veg Sandwich', 'Snacks', 'Grilled with cheese', 110.00, '/menu/veg-sandwich.jpg', true),

    -- Desserts
    ('Brownie', 'Desserts', 'Warm chocolate brownie', 100.00, '/menu/brownie.jpg', true),
    ('Classic Cheesecake', 'Desserts', 'Smooth and creamy baked cheesecake on a buttery biscuit base', 180.00, 'https://images.unsplash.com/photo-1533134242443-d4fd215305ad?w=600', true)
) as v(name, category, description, price, image_url, is_active)
where not exists (
  select 1 from menu_items m where m.name = v.name
);
