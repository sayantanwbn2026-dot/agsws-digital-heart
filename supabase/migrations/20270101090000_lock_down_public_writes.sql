-- Every public form now goes through the `public-submit` edge function, and every
-- CMS upload through `cms-api`. Nothing needs to write from the browser any more.
--
-- DEPLOY ORDER: deploy the edge functions and the website first, then run this.
-- An older website build writes the newsletter form straight to the table.

DROP POLICY IF EXISTS "Anyone can submit application" ON public.support_applications;
DROP POLICY IF EXISTS "Anyone can subscribe" ON public.newsletter_subscriptions;

-- "Authenticated" meant any signed-in Supabase user, not CMS administrators.
DROP POLICY IF EXISTS "Authenticated upload cms" ON storage.objects;
DROP POLICY IF EXISTS "Authenticated update cms" ON storage.objects;
DROP POLICY IF EXISTS "Authenticated delete cms" ON storage.objects;
