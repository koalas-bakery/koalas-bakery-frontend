git clone {HTTPS URL}
npm i
cd ./koalas-bakery
npm run dev

Create `.env.local` from `.env.example` and set `NEXT_PUBLIC_API_URL` to the
deployed Worker URL without a trailing slash. Configure that frontend origin
as `FRONTEND_URL` in the Worker and set `BAKERY_ADMIN_SECRET` as a Cloudflare
secret. Admin requests send the secret as a bearer token.