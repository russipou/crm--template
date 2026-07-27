from django.db.models import Count, F, Q
from django.utils.text import slugify
from rest_framework import permissions
from rest_framework.parsers import MultiPartParser
from rest_framework.response import Response
from rest_framework.views import APIView
from core.viewsets import BusinessScopedViewSet
from core.csv_import import read_csv_rows, ImportResult
from .models import Category, Product, StockMovement
from .serializers import CategorySerializer, ProductSerializer, StockMovementSerializer


class CategoryViewSet(BusinessScopedViewSet):
    serializer_class = CategorySerializer

    def get_queryset(self):
        return Category.objects.filter(business=self.request.user.business).annotate(
            product_count=Count("products")
        )


class ProductViewSet(BusinessScopedViewSet):
    serializer_class = ProductSerializer

    def get_queryset(self):
        qs = Product.objects.filter(business=self.request.user.business)
        category = self.request.query_params.get("category")
        low_stock = self.request.query_params.get("low_stock")
        search = self.request.query_params.get("search")
        if category:
            qs = qs.filter(category_id=category)
        if search:
            qs = qs.filter(Q(name__icontains=search) | Q(sku__icontains=search))
        qs = qs.select_related("category")
        if low_stock == "true":
            qs = qs.filter(quantity_in_stock__lte=F("reorder_level"))
        return qs.order_by("name")


class StockMovementViewSet(BusinessScopedViewSet):
    serializer_class = StockMovementSerializer

    def get_queryset(self):
        qs = StockMovement.objects.filter(business=self.request.user.business).select_related("product")
        product = self.request.query_params.get("product")
        if product:
            qs = qs.filter(product_id=product)
        return qs.order_by("-created_at")


class ProductImportView(APIView):
    """
    POST /api/products/import/  (multipart/form-data, field name: file)

    Bulk-imports a client's existing product/inventory list from a CSV
    export of their old spreadsheet or system. Recognised columns
    (case/spacing insensitive): name (required), sku, category, unit,
    cost_price, unit_price, quantity_in_stock (or "stock"/"quantity"),
    reorder_level, description. If a row has no SKU, one is generated
    automatically from the product name so imports from businesses that
    never used SKUs still work. Categories are created automatically if
    they don't already exist. Matches existing products by SKU to avoid
    duplicates on a re-run of the same import.
    """

    permission_classes = [permissions.IsAuthenticated]
    parser_classes = [MultiPartParser]

    def post(self, request):
        upload = request.FILES.get("file")
        if not upload:
            return Response({"detail": "No file uploaded. Attach a CSV as 'file'."}, status=400)

        business = request.user.business
        result = ImportResult()
        category_cache = {}

        def get_category(name):
            name = (name or "").strip()
            if not name:
                return None
            if name.lower() not in category_cache:
                category, _ = Category.objects.get_or_create(business=business, name=name)
                category_cache[name.lower()] = category
            return category_cache[name.lower()]

        def unique_sku(base):
            base = slugify(base)[:20].upper() or "ITEM"
            sku = base
            i = 1
            while Product.objects.filter(business=business, sku=sku).exists():
                i += 1
                sku = f"{base}-{i}"
            return sku

        for row_number, row in read_csv_rows(upload):
            name = row.get("name") or row.get("product_name") or row.get("item_name")
            if not name:
                result.add_error(row_number, "Missing required 'name' column.")
                continue

            try:
                sku = row.get("sku") or unique_sku(name)
                quantity = row.get("quantity_in_stock") or row.get("stock") or row.get("quantity") or 0
                defaults = {
                    "name": name,
                    "category": get_category(row.get("category")),
                    "unit": row.get("unit") or "unit",
                    "cost_price": row.get("cost_price") or 0,
                    "unit_price": row.get("unit_price") or row.get("price") or 0,
                    "quantity_in_stock": quantity or 0,
                    "reorder_level": row.get("reorder_level") or 10,
                    "description": row.get("description", ""),
                }
                obj, created = Product.objects.update_or_create(
                    business=business, sku=sku, defaults=defaults
                )
                if created:
                    result.created += 1
                else:
                    result.updated += 1
            except Exception as exc:  # noqa: BLE001 — surface any row-level failure without aborting the batch
                result.add_error(row_number, str(exc))

        return Response(result.as_dict())
