from decimal import Decimal
from django.db import transaction
from rest_framework import serializers

from .models import Product, Sale, SaleItem, Purchase, PurchaseItem


class ProductSerializer(serializers.ModelSerializer):

    class Meta:
        model = Product
        fields = '__all__'

    def validate_price(self, value):
        if value <= 0:
            raise serializers.ValidationError(
                'Price must be greater than zero.'
            )
        return value

    def validate_stock(self, value):
        if value < 0:
            raise serializers.ValidationError(
                'Stock cannot be negative.'
            )
        return value


class SaleItemSerializer(serializers.ModelSerializer):

    product_name = serializers.CharField(
        source='product.name',
        read_only=True
    )

    class Meta:
        model = SaleItem
        fields = [
            'id',
            'product',
            'product_name',
            'quantity',
            'price',
            'cost_price'
        ]
        read_only_fields = ['price', 'cost_price']

    def validate_quantity(self, value):
        if value <= 0:
            raise serializers.ValidationError(
                'Quantity must be greater than zero.'
            )
        return value


class SaleSerializer(serializers.ModelSerializer):

    items = SaleItemSerializer(many=True)

    class Meta:
        model = Sale
        fields = [
            'id',
            'customer',
            'phone',
            'total',
            'created_at',
            'items'
        ]
        read_only_fields = ['total', 'created_at']

    def validate_items(self, items):
        if not items:
            raise serializers.ValidationError(
                'At least one product is required.'
            )
        return items

    @transaction.atomic
    def create(self, validated_data):
        items = validated_data.pop('items')

        sale = Sale.objects.create(**validated_data)

        total = Decimal('0.00')

        for item in items:
            product = Product.objects.get(
                pk=item['product'].pk
            )

            quantity = item['quantity']

            if quantity > product.stock:
                raise serializers.ValidationError(
                    product.name + ': Only ' +
                    str(product.stock) +
                    ' items are available in stock.'
                )

            cost_price = product.average_cost

            if cost_price <= 0:
                raise serializers.ValidationError(
                    product.name +
                    ': Cost price is not available. Please record a purchase before selling this product.'
                )

            product.stock -= quantity
            product.save()

            SaleItem.objects.create(
                sale=sale,
                product=product,
                quantity=quantity,
                price=product.price,
                cost_price=cost_price
            )

            total += product.price * quantity

        sale.total = total
        sale.save()

        return sale


class PurchaseItemSerializer(serializers.ModelSerializer):

    product_name = serializers.CharField(
        source='product.name',
        read_only=True
    )

    class Meta:
        model = PurchaseItem
        fields = [
            'id',
            'product',
            'product_name',
            'quantity',
            'price'
        ]

    def validate_quantity(self, value):
        if value <= 0:
            raise serializers.ValidationError(
                'Quantity must be greater than zero.'
            )
        return value

    def validate_price(self, value):
        if value <= 0:
            raise serializers.ValidationError(
                'Price must be greater than zero.'
            )
        return value


class PurchaseSerializer(serializers.ModelSerializer):

    items = PurchaseItemSerializer(many=True)

    class Meta:
        model = Purchase
        fields = [
            'id',
            'supplier',
            'total',
            'created_at',
            'items'
        ]
        read_only_fields = ['total', 'created_at']

    def validate_items(self, items):
        if not items:
            raise serializers.ValidationError(
                'At least one product is required.'
            )
        return items

    @transaction.atomic
    def create(self, validated_data):
        items = validated_data.pop('items')

        purchase = Purchase.objects.create(**validated_data)

        total = Decimal('0.00')

        for item in items:
            product = Product.objects.get(
                pk=item['product'].pk
            )

            quantity = item['quantity']
            purchase_price = item['price']

            old_stock = product.stock
            new_stock = old_stock + quantity

            if old_stock > 0:
                old_value = product.average_cost * old_stock
                new_value = purchase_price * quantity

                product.average_cost = (
                    old_value + new_value
                ) / Decimal(new_stock)
            else:
                product.average_cost = purchase_price

            product.stock = new_stock
            product.save()

            PurchaseItem.objects.create(
                purchase=purchase,
                product=product,
                quantity=quantity,
                price=purchase_price
            )

            total += purchase_price * quantity

        purchase.total = total
        purchase.save()

        return purchase