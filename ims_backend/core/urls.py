
from django.contrib import admin
from django.urls import path, include
from rest_framework.routers import DefaultRouter
from rest_framework_simplejwt.views import TokenObtainPairView

from inventory.views import (
    ProductViewSet,
    SaleViewSet,
    PurchaseViewSet,
    me,
    dashboard,
    reports
)

router = DefaultRouter()
router.register('products', ProductViewSet)
router.register('sales', SaleViewSet)
router.register('purchases', PurchaseViewSet)

urlpatterns = [
    path('admin/', admin.site.urls),
    path('api/token/', TokenObtainPairView.as_view()),
    path('api/me/', me),
    path('api/dashboard/', dashboard),
    path('api/reports/', reports),
    path('api/', include(router.urls)),
]
