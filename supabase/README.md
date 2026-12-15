# Accounts setup (about 10 minutes)

1. Make a free account at supabase.com and create a project (region: Sydney).
2. SQL Editor > New query: paste `setup.sql` and press Run.
3. Authentication > URL Configuration: set Site URL to `https://nolsys.github.io/surf-fit-coach/`.
4. Authentication > Email Templates > Magic Link: add the line `Your code: {{ .Token }}` so emails carry a 6-digit code.
5. Project Settings > API: copy the Project URL and the anon public key into `account.js`.

Later, before launch: set up your own email sender (Authentication > SMTP) so sign-in emails aren't limited to a few an hour.
