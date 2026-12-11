# Monitoreo de la ternerera - Fundo San Carlos

App de monitoreo de temperatura, humedad y pH de los corrales. Instalable como PWA.
Datos y autenticación: Supabase propio (variables en `.env`).

## Desarrollo
```sh
npm i
npm run dev
```

## Producción
```sh
npm run build
```
Variables necesarias en el hosting: `VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY`, `VITE_SUPABASE_PROJECT_ID`.
