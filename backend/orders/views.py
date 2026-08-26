from rest_framework import status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response

from menu.models import FoodItem
from .models import Order, OrderItem
from .serializers import OrderSerializer, PlaceOrderSerializer


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def place_order(request):
    """
    POST /api/orders/
    Body: { cart: [{id, name, price, quantity, prepTime, ...}], pickupSlot, paymentMethod, couponApplied }
    """
    serializer = PlaceOrderSerializer(data=request.data)
    if not serializer.is_valid():
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    data = serializer.validated_data
    cart = data['cart']

    # Calculate total
    subtotal = sum(int(item['price']) * int(item['quantity']) for item in cart)
    discount = round(subtotal * 0.1) if data['couponApplied'] else 0
    tax = round((subtotal - discount) * 0.05)
    total = subtotal - discount + tax

    # Max prep time → ETA
    eta = max((int(item.get('prepTime', 10)) for item in cart), default=12)

    order = Order.objects.create(
        user=request.user,
        total=total,
        pickup_slot=data['pickupSlot'],
        payment_method=data['paymentMethod'],
        coupon_applied=data['couponApplied'],
        eta=eta,
    )

    for item in cart:
        food_obj = None
        try:
            food_obj = FoodItem.objects.get(pk=int(item['id']))
        except (FoodItem.DoesNotExist, (ValueError, KeyError)):
            pass

        OrderItem.objects.create(
            order=order,
            food_item=food_obj,
            name=item['name'],
            price=int(item['price']),
            quantity=int(item['quantity']),
        )

    return Response(OrderSerializer(order).data, status=status.HTTP_201_CREATED)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def my_orders(request):
    """GET /api/orders/  — current user's order history."""
    orders = Order.objects.filter(user=request.user)
    return Response(OrderSerializer(orders, many=True).data)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def order_detail(request, pk):
    """GET /api/orders/<id>/  — single order (owner or admin)."""
    try:
        order = Order.objects.get(pk=pk)
    except Order.DoesNotExist:
        return Response({'detail': 'Not found.'}, status=status.HTTP_404_NOT_FOUND)

    if order.user != request.user and request.user.role != 'admin':
        return Response({'detail': 'Forbidden.'}, status=status.HTTP_403_FORBIDDEN)

    return Response(OrderSerializer(order).data)


@api_view(['PATCH'])
@permission_classes([IsAuthenticated])
def update_order_status(request, pk):
    """
    PATCH /api/orders/<id>/status/
    Body: { status: 'preparing' | 'ready' | 'completed' }
    Admin only.
    """
    if request.user.role != 'admin':
        return Response({'detail': 'Admin only.'}, status=status.HTTP_403_FORBIDDEN)

    try:
        order = Order.objects.get(pk=pk)
    except Order.DoesNotExist:
        return Response({'detail': 'Not found.'}, status=status.HTTP_404_NOT_FOUND)

    new_status = request.data.get('status')
    valid = [s[0] for s in Order.STATUS_CHOICES]
    if new_status not in valid:
        return Response({'detail': f'Invalid status. Choose from {valid}.'}, status=status.HTTP_400_BAD_REQUEST)

    order.status = new_status
    order.save()
    return Response(OrderSerializer(order).data)


# ── Admin views ────────────────────────────────────────────────────────────────

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def admin_orders(request):
    """GET /api/admin/orders/  — all orders (admin only)."""
    if request.user.role != 'admin':
        return Response({'detail': 'Admin only.'}, status=status.HTTP_403_FORBIDDEN)

    orders = Order.objects.select_related('user').prefetch_related('items')
    return Response(OrderSerializer(orders, many=True).data)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def queue_status(request):
    """
    GET /api/queue/
    Returns live queue info — publicly accessible.
    """
    from django.db.models import Count
    from django.utils import timezone
    import datetime

    today = timezone.now().date()
    active = Order.objects.filter(
        status__in=['placed', 'preparing'],
        placed_at__date=today,
    )
    ready = Order.objects.filter(status='ready', placed_at__date=today).first()
    total_today = Order.objects.filter(placed_at__date=today).count()

    upcoming = []
    for o in active.order_by('placed_at')[:5]:
        upcoming.append({
            'token': o.token,
            'customer': o.user.first_name or o.user.username,
            'items': o.items.count(),
            'eta': f"{o.eta} min",
        })

    return Response({
        'now_serving': ready.token if ready else None,
        'in_queue': active.count(),
        'total_today': total_today,
        'upcoming': upcoming,
    })
