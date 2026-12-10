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
  ('free_delivery_min', '1200'),
  ('announcement', '"Baked to order. Order 2 days ahead for delivery anywhere in Batangas."'),
  ('facebook_page', '"https://www.facebook.com/casacrumb"'),
  ('messenger_username', '"casacrumb"'),
  ('instagram', '"https://www.instagram.com/casacrumb"'),
  ('tiktok', '"https://www.tiktok.com/@casacrumb"'),
  ('contact_email', '"hello@casacrumb.ph"'),
  ('contact_phone', '"+63 900 000 0000"'),
  ('address', '"Lipa City, Batangas"')
on conflict (key) do nothing;

insert into public.blog_posts (title, slug, excerpt, content, cover_url, tags, status, published_at) values
  ('The secret to a chewy center', 'secret-to-a-chewy-center',
   'Brown butter, a long rest and an early pull from the oven. Here is how we get that soft middle every time.',
   E'Every Casa Crumb cookie starts the day before you eat it.\n\n## Brown the butter\n\nWe cook our butter until it smells like toffee. It adds depth and drives off water, which keeps the crumb tender.\n\n## Let the dough rest\n\nA 24-hour rest lets the flour hydrate fully. The result: richer flavor and a chewier bite.\n\n## Pull them early\n\nWe take the trays out while the centers still look a little underdone. They finish setting on the tray.',
   'https://images.unsplash.com/photo-1499636136210-6f4ee915583e?w=1200&q=80&fit=crop',
   '{baking,tips}', 'published', now() - interval '3 days'),
  ('Meet Velvet Dream', 'meet-velvet-dream',
   'Our newest cookie hides a cream cheese center inside a soft red velvet dough.',
   E'Velvet Dream took us eleven test batches.\n\nThe trick was freezing little discs of cream cheese filling so they stay molten in the middle without leaking.\n\n> Best enjoyed slightly warm — ten seconds in the microwave does it.',
   '/products/velvetdream.png', '{new flavor}', 'published', now() - interval '10 days')
on conflict (slug) do nothing;
