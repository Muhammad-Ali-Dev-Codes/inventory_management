-- Backfill: Create profiles and stores for users registered before the trigger existed

INSERT INTO public.stores (name, owner_id)
SELECT 
  COALESCE(raw_user_meta_data ->> 'name', 'My Store') || '''s Store',
  id
FROM auth.users
WHERE id NOT IN (SELECT owner_id FROM public.stores);

INSERT INTO public.profiles (id, email, name, store_id)
SELECT 
  au.id,
  COALESCE(au.email, ''),
  COALESCE(au.raw_user_meta_data ->> 'name', ''),
  s.id
FROM auth.users au
JOIN public.stores s ON s.owner_id = au.id
WHERE au.id NOT IN (SELECT id FROM public.profiles);
