from datetime import timedelta
from decimal import Decimal

from django.db.models import Sum, Count, ProtectedError
from django.db.models.functions import TruncDate
from django.utils import timezone
from django.utils.dateparse import parse_date

from rest_framework import viewsets, filters
from rest_framework.decorators import (
    api_view,
    permission_classes
)
from rest_framework.response import Response

from .models import Product, Sale, SaleItem, Purchase
from .serializers import (
    ProductSerializer,
    SaleSerializer,
    PurchaseSerializer
)
from .permissions import (
    AdminProductPermission,
    AdminOnlyPermission,
    AuthenticatedUserPermission
)


class ProductViewSet(viewsets.ModelViewSet):
    queryset = Product.objects.all()
    serializer_class = ProductSerializer
    filter_backends = [filters.SearchFilter]
    search_fields = ['name']
    permission_classes = [AdminProductPermission]

    def destroy(self, request, *args, **kwargs):
        try:
            return super().destroy(request, *args, **kwargs)
        except ProtectedError:
            return Response(
                {
                    'error': 'This product cannot be deleted because it is used in sales or purchases.'
                },
                status=400
            )


class SaleViewSet(viewsets.ModelViewSet):
    queryset = Sale.objects.all().order_by('-id')
    serializer_class = SaleSerializer
    permission_classes = [AuthenticatedUserPermission]
    http_method_names = ['get', 'post']


class PurchaseViewSet(viewsets.ModelViewSet):
    queryset = Purchase.objects.all().order_by('-id')
    serializer_class = PurchaseSerializer
    permission_classes = [AuthenticatedUserPermission]
    http_method_names = ['get', 'post']


@api_view(['GET'])
@permission_classes([AuthenticatedUserPermission])
def me(request):
    role = 'admin' if request.user.is_superuser else 'staff'

    return Response({
        'username': request.user.username,
        'role': role
    })


@api_view(['GET'])
@permission_classes([AuthenticatedUserPermission])
def dashboard(request):
    today = timezone.localdate()
    start = today - timedelta(days=6)

    threshold = request.query_params.get('threshold', 10)

    try:
        threshold = int(threshold)
        if threshold < 1:
            threshold = 10
    except (TypeError, ValueError):
        threshold = 10

    today_sales = Sale.objects.filter(created_at__date=today)
    today_purchases = Purchase.objects.filter(created_at__date=today)

    daily_sales = (
        Sale.objects.filter(created_at__date__range=(start, today))
        .annotate(day=TruncDate('created_at'))
        .values('day')
        .annotate(total=Sum('total'))
        .order_by('day')
    )

    totals = {
        row['day']: row['total']
        for row in daily_sales
    }

    days = [start + timedelta(days=i) for i in range(7)]

    low_stock = Product.objects.filter(
        stock__lt=threshold
    ).values('id', 'name', 'stock')

    return Response({
        'today_total': today_sales.aggregate(
            s=Sum('total')
        )['s'] or Decimal('0.00'),

        'today_bills': today_sales.count(),

        'today_purchase_total': today_purchases.aggregate(
            s=Sum('total')
        )['s'] or Decimal('0.00'),

        'threshold': threshold,

        'low_stock': list(low_stock),

        'week': [
            {
                'day': str(day),
                'total': totals.get(day, Decimal('0.00'))
            }
            for day in days
        ]
    })


@api_view(['GET'])
@permission_classes([AdminOnlyPermission])
def reports(request):
    today = timezone.localdate()
    default_start = today.replace(day=1)

    start_date = parse_date(
        request.query_params.get('start_date', str(default_start))
    )

    end_date = parse_date(
        request.query_params.get('end_date', str(today))
    )

    if not start_date or not end_date:
        return Response(
            {'error': 'Please provide valid dates in YYYY-MM-DD format.'},
            status=400
        )

    if start_date > end_date:
        return Response(
            {'error': 'Start date cannot be after end date.'},
            status=400
        )

    sales = Sale.objects.filter(
        created_at__date__range=(start_date, end_date)
    )

    purchases = Purchase.objects.filter(
        created_at__date__range=(start_date, end_date)
    )

    sale_items = SaleItem.objects.filter(
        sale__created_at__date__range=(start_date, end_date)
    ).select_related('product', 'sale')

    total_revenue = sales.aggregate(
        amount=Sum('total')
    )['amount'] or Decimal('0.00')

    total_purchase_amount = purchases.aggregate(
        amount=Sum('total')
    )['amount'] or Decimal('0.00')

    known_cost_items = sale_items.filter(cost_price__gt=0)

    cost_of_goods_sold = Decimal('0.00')
    known_revenue = Decimal('0.00')
    product_sales = {}

    for item in sale_items:
        name = item.product.name

        if name not in product_sales:
            product_sales[name] = {
                'product_name': name,
                'quantity_sold': 0,
                'revenue': Decimal('0.00')
            }

        product_sales[name]['quantity_sold'] += item.quantity
        product_sales[name]['revenue'] += item.price * item.quantity

    for item in known_cost_items:
        cost_of_goods_sold += item.cost_price * item.quantity
        known_revenue += item.price * item.quantity

    gross_profit = known_revenue - cost_of_goods_sold

    profit_percentage = (
        (gross_profit / known_revenue) * 100
        if known_revenue > 0
        else Decimal('0.00')
    )

    daily_sales = (
        sales.annotate(day=TruncDate('created_at'))
        .values('day')
        .annotate(
            total=Sum('total'),
            bills=Count('id')
        )
        .order_by('day')
    )

    return Response({
        'start_date': str(start_date),
        'end_date': str(end_date),

        'total_revenue': total_revenue,
        'total_bills': sales.count(),
        'total_purchase_amount': total_purchase_amount,

        'cost_of_goods_sold': cost_of_goods_sold,
        'gross_profit': gross_profit,
        'profit_percentage': round(profit_percentage, 2),

        'profit_data_complete': not sale_items.filter(
            cost_price=0
        ).exists(),

        'untracked_sales_items': sale_items.filter(
            cost_price=0
        ).count(),

        'product_wise_sales': list(product_sales.values()),

        'daily_sales': [
            {
                'date': str(row['day']),
                'revenue': row['total'],
                'bills': row['bills']
            }
            for row in daily_sales
        ]
    })