from django.urls import path
from rest_framework.routers import DefaultRouter
from .views import CustomerViewSet, CustomerNoteViewSet, CustomerImportView

router = DefaultRouter()
router.register("customers", CustomerViewSet, basename="customer")
router.register("customer-notes", CustomerNoteViewSet, basename="customer-note")

urlpatterns = [
    path("customers/import/", CustomerImportView.as_view(), name="customer-import"),
] + router.urls
