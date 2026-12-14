# API Quick Reference

Base URL: `http://localhost:5000/api`

Protected endpoints use `Authorization: Bearer <Better Auth JWT>`.

## Menu search examples
- `GET /menu?search=pepperoni`
- `GET /menu?category=Classic%20Pizzas&location=Dhaka`
- `GET /menu?sort=price-asc`
- `GET /menu?sort=price-desc&page=1&limit=12`

## Create menu item
`POST /menu` as `multipart/form-data` with `itemName`, `category`, `description`, `price`, `location` and one or more `images` file fields.

## Create order
`POST /orders` JSON:
```json
{
  "itemId": "MONGODB_MENU_ITEM_ID",
  "deliveryDate": "2027-01-10",
  "deliveryAddress": "Dhaka, Bangladesh",
  "message": "Please call before delivery"
}
```

## Vendor response
`PATCH /orders/:id/respond` JSON: `{ "status": "accepted" }` or `{ "status": "rejected" }`.

## Admin review
`PATCH /admin/menu/:id/status` JSON: `{ "status": "approved" }`.
