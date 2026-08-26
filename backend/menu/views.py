from rest_framework import status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response

from .models import FoodItem
from .serializers import FoodItemSerializer


@api_view(['GET'])
@permission_classes([AllowAny])
def food_list(request):
    """
    GET /api/menu/
    Optional query params: ?category=veg&available=true&search=biryani
    """
    qs = FoodItem.objects.all()

    category = request.query_params.get('category')
    if category and category != 'all':
        qs = qs.filter(category=category)

    available = request.query_params.get('available')
    if available is not None:
        qs = qs.filter(available=available.lower() == 'true')

    search = request.query_params.get('search')
    if search:
        qs = qs.filter(name__icontains=search)

    popular = request.query_params.get('popular')
    if popular is not None:
        qs = qs.filter(popular=popular.lower() == 'true')

    return Response(FoodItemSerializer(qs, many=True).data)


@api_view(['GET'])
@permission_classes([AllowAny])
def food_detail(request, pk):
    """GET /api/menu/<id>/"""
    try:
        item = FoodItem.objects.get(pk=pk)
    except FoodItem.DoesNotExist:
        return Response({'detail': 'Not found.'}, status=status.HTTP_404_NOT_FOUND)
    return Response(FoodItemSerializer(item).data)


@api_view(['POST'])
@permission_classes([AllowAny])
def food_create(request):
    """
    POST /api/menu/create/
    Open for now — in production gate this behind IsAuthenticated + role check.
    """
    serializer = FoodItemSerializer(data=request.data)
    if serializer.is_valid():
        serializer.save()
        return Response(serializer.data, status=status.HTTP_201_CREATED)
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(['PATCH', 'DELETE'])
@permission_classes([AllowAny])
def food_update(request, pk):
    """PATCH/DELETE /api/menu/<id>/update/"""
    try:
        item = FoodItem.objects.get(pk=pk)
    except FoodItem.DoesNotExist:
        return Response({'detail': 'Not found.'}, status=status.HTTP_404_NOT_FOUND)

    if request.method == 'DELETE':
        item.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)

    serializer = FoodItemSerializer(item, data=request.data, partial=True)
    if serializer.is_valid():
        serializer.save()
        return Response(serializer.data)
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
