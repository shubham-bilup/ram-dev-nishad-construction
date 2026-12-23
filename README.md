# Ram Dev Nishad Construction

Official website for Ram Dev Nishad Construction in Bharatkund, Ayodhya. The static site is hosted on GitHub Pages.

## Enable enquiry storage and project management

The public site remains usable without a backend. Until Supabase is configured, enquiries continue through WhatsApp and the project gallery uses its representative placeholders.

1. Create a Supabase project.
2. In Supabase **Authentication → Users**, create the owner account. Disable public sign-ups in the authentication provider settings.
3. Open the Supabase SQL Editor and run [`supabase/schema.sql`](supabase/schema.sql).
4. Add the owner as an administrator by running this query with the account email:

   ```sql
   insert into public.site_admins (user_id)
   select id from auth.users where email = 'owner@example.com'
   on conflict (user_id) do nothing;
   ```

5. Copy the project URL and publishable key (or legacy `anon` key) from **Project Settings → API** into `supabase-config.js`:

   ```js
   window.SUPABASE_CONFIG = {
     url: 'https://your-project.supabase.co',
     anonKey: 'your-public-publishable-key'
   };
   ```

   The publishable/anon key is intended for browser use. Never put a Supabase `service_role` or secret key in this repository.

6. Commit and push the configuration. GitHub Pages will then load enquiries into Supabase and display published project stories.
7. Sign in at `/admin.html` to add, edit, publish or delete project stories and review up to 100 recent enquiries.

The database uses row-level security: visitors can submit enquiries and view published projects, while only the explicitly registered admin account can view enquiries or manage project content.
