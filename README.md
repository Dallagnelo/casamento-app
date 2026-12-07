# Nosso casamento

App web instalável para acompanhar o casamento: checklist por mês, orçamento, convidados, fornecedores e cartório. Visual Bordô & Anil.

## Rodar no computador

```bash
npm install
npm run dev
```

Sem as variáveis abaixo o app funciona só com os dados salvos no próprio aparelho.

## Nuvem (Supabase)

1. Rode `supabase/schema.sql` no SQL Editor do projeto.
2. Crie `.env.local` com:

```
NEXT_PUBLIC_SUPABASE_URL=https://<ref>.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_...
```

3. Em Authentication, URL Configuration, coloque o endereço publicado como Site URL.

## Publicar (Vercel)

Importe o repositório em vercel.com/new e cadastre as duas variáveis acima.
