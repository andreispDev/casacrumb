-- Casa Crumb · starter content. Safe to run more than once.

insert into public.products
  (name, slug, description, price, category, tag, image_url, stock, is_active, is_featured, sort_order)
values
  ('Walnut Royale', 'walnut-royale', 'A decadent chocolate chip cookie elevated with toasted walnuts for a buttery crunch and nutty depth.', 60, 'Classic', 'Bestseller', '/products/walnutroyale.png', 48, true, true, 1),
  ('Campfire Crave', 'campfire-crave', 'Toasted marshmallow, graham crumble and dark chocolate folded into a brown-butter dough.', 60, 'Classic', 'Bestseller', '/products/campfirecrave.png', 36, true, true, 2),
  ('Emerald Elation', 'emerald-elation', 'A luxurious matcha cookie with a smooth, earthy sweetness and soft, melt-in-your-mouth texture.', 60, 'Specialty', '', '/products/emeraldelation.png', 30, true, false, 3),
  ('Double Decadence', 'double-decadence', 'A deeply rich, double-chocolate cookie crafted for intense cocoa flavor and pure chocolate indulgence.', 60, 'Classic', '', '/products/doubledecadence.png', 40, true, false, 4),
  ('Velvet Dream', 'velvet-dream', 'A plush red velvet cookie with a soft, velvety crumb and a luscious cream cheese center that melts into every bite.', 60, 'Specialty', 'New', '/products/velvetdream.png', 24, true, true, 5)
on conflict (slug) do nothing;

insert into public.settings (key, value) values
  ('store_name', '"Casa Crumb"'),
  ('tagline', '"Small-batch artisan cookies, baked fresh in Batangas."'),
  ('currency', '"₱"'),
  ('delivery_fee', '80'),
  ('free_delivery_min', '1200'),
  ('announcement', '"Free delivery on orders above ₱1,200 · Use code CASA10 for 10% off"'),
  ('facebook_page', '"https://www.facebook.com/casacrumb"'),
  ('messenger_username', '"casacrumb"'),
  ('instagram', '"https://www.instagram.com/casacrumb"'),
  ('tiktok', '"https://www.tiktok.com/@casacrumb"'),
  ('contact_email', '"hello@casacrumb.ph"'),
  ('contact_phone', '"+63 900 000 0000"'),
  ('address', '"Lipa City, Batangas"')
on conflict (key) do nothing;
