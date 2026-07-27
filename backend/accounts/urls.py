from django.urls import path
from rest_framework.routers import DefaultRouter
from rest_framework_simplejwt.views import TokenRefreshView

from .views import BusinessTokenObtainPairView, MeView, TeamViewSet

router = DefaultRouter()
router.register("team", TeamViewSet, basename="team")

# Note: there is deliberately no public "signup" endpoint. Each deployment
# hosts exactly one business, so the owner account is created once via
# `python manage.py create_business` during setup (see
# tenants/management/commands/create_business.py), not through self-service
# signup. Additional staff are added afterwards from Settings > Team by an
# owner/admin, via the `team` endpoint below.
urlpatterns = [
    path("login/", BusinessTokenObtainPairView.as_view(), name="login"),
    path("login/refresh/", TokenRefreshView.as_view(), name="login-refresh"),
    path("me/", MeView.as_view(), name="me"),
] + router.urls
