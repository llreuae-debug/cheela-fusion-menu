# Cheela Fusion Menu

Responsive React + Vite + TypeScript + Tailwind CSS pizza & sides menu and ordering web application with a local JSON catalog (`src/data/menu.json`), live search across all **27 categories (133 items)**, persistent cart in `localStorage`, WhatsApp ordering (`+92 339 0007107`), live 9:16 PDF menu export, and Admin Studio.

## Quick Start

### Install dependencies
```bash
bun install
```

### Run locally
```bash
bun run dev
```

### Typecheck & Build for production
```bash
bun run lint
bun run build
```

### Run unit tests (cart math, search & 27-category data verification)
```bash
bun test
```

## How to Edit `src/data/menu.json`

All 27 categories and 133 items live in [`src/data/menu.json`](src/data/menu.json):

```json
{
  "brand": "Cheela Fusion",
  "currency": "Rs.",
  "categories": [
    {
      "id": "pasta",
      "name": "Pasta",
      "items": [
        {
          "id": "creamy-chicken-alfredo-pasta",
          "name": "Creamy Chicken Alfredo Pasta",
          "description": "Penne pasta tossed in rich garlic-parmesan cream sauce with tender grilled chicken.",
          "price": 850,
          "badges": ["new"],
          "image": "pasta_alfredo",
          "variants": []
        }
      ]
    }
  ]
}
```

- **`price`**: Integer in Pakistani Rupees (`Rs.`), no decimals.
- **`badges`**: Optional array containing any of `"new"`, `"hot"`, `"best_seller"`, `"vegetarian"`.
- **`image`**: Asset key mapped in `PHOTO_ASSETS` inside `src/data/menuData.ts`.
- **`variants`**: Optional array of `{ id, label, shortLabel, price }` if an item has multiple sizes/options; leave `[]` for single-price items.
