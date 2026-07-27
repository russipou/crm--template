from django.db.models import Count, Sum, Q, F, DecimalField
from django.db.models.functions import Coalesce
from rest_framework import viewsets, permissions
from rest_framework.parsers import MultiPartParser
from rest_framework.response import Response
from rest_framework.views import APIView
from core.viewsets import BusinessScopedViewSet
from core.csv_import import read_csv_rows, ImportResult
from .models import Customer, CustomerNote
from .serializers import CustomerSerializer, CustomerNoteSerializer


class CustomerViewSet(BusinessScopedViewSet):
    serializer_class = CustomerSerializer

    def get_queryset(self):
        qs = (
            Customer.objects.filter(business=self.request.user.business)
            .annotate(
                order_count=Count("orders", distinct=True),
                total_spent=Coalesce(
                    Sum(
                        F("orders__items__quantity") * F("orders__items__unit_price"),
                        filter=Q(orders__status="paid"),
                    ),
                    0,
                    output_field=DecimalField(),
                ),
            )
        )
        status = self.request.query_params.get("status")
        search = self.request.query_params.get("search")
        if status:
            qs = qs.filter(status=status)
        if search:
            qs = qs.filter(
                Q(name__icontains=search) | Q(company__icontains=search) | Q(email__icontains=search)
            )
        return qs.order_by("-created_at")


class CustomerNoteViewSet(viewsets.ModelViewSet):
    serializer_class = CustomerNoteSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return CustomerNote.objects.filter(business=self.request.user.business)

    def perform_create(self, serializer):
        serializer.save(business=self.request.user.business, author=self.request.user)


class CustomerImportView(APIView):
    """
    POST /api/customers/import/  (multipart/form-data, field name: file)

    Bulk-imports a client's existing customer list from a CSV export of
    their old spreadreadsheet/system. Recognised columns (case/spacing
    insensitive — "Customer Name", "customer_name" and "Customer-Name" all
    work): name (required), company, email, phone, address, status
    (lead/active/inactive, defaults to "lead"), source, estimated_value,
    tags. Any other columns in the file are ignored. Matches existing
    customers by email (if provided) to avoid creating duplicates on a
    re-run of the same import.
    """

    permission_classes = [permissions.IsAuthenticated]
    parser_classes = [MultiPartParser]

    VALID_STATUSES = {choice[0] for choice in Customer.STATUS_CHOICES}

    def post(self, request):
        upload = request.FILES.get("file")
        if not upload:
            return Response({"detail": "No file uploaded. Attach a CSV as 'file'."}, status=400)

        business = request.user.business
        result = ImportResult()

        for row_number, row in read_csv_rows(upload):
            name = row.get("name") or row.get("customer_name") or row.get("full_name")
            if not name:
                result.add_error(row_number, "Missing required 'name' column.")
                continue

            status_value = (row.get("status") or "lead").lower()
            if status_value not in self.VALID_STATUSES:
                status_value = "lead"

            try:
                estimated_value = row.get("estimated_value") or 0
                defaults = {
                    "name": name,
                    "company": row.get("company", ""),
                    "phone": row.get("phone", ""),
                    "address": row.get("address", ""),
                    "status": status_value,
                    "source": row.get("source", ""),
                    "estimated_value": estimated_value or 0,
                    "tags": row.get("tags", ""),
                }
                email = row.get("email", "")
                if email:
                    obj, created = Customer.objects.update_or_create(
                        business=business, email=email, defaults=defaults
                    )
                else:
                    Customer.objects.create(business=business, email="", **defaults)
                    created = True
                if created:
                    result.created += 1
                else:
                    result.updated += 1
            except Exception as exc:  # noqa: BLE001 — surface any row-level failure without aborting the batch
                result.add_error(row_number, str(exc))

        return Response(result.as_dict())
