from django.contrib import admin
from .models import Product, Sale, SaleItem, Purchase, PurchaseItem

admin.site.register(Product)
admin.site.register(Sale)
admin.site.register(SaleItem)
admin.site.register(Purchase)
admin.site.register(PurchaseItem)