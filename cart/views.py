from decimal import Decimal

from django.contrib import messages
from django.db import transaction
from django.http import JsonResponse
from django.shortcuts import redirect
from django.urls import reverse
from django.views.decorators.http import require_GET, require_POST

from Products.models import Product
from .models import Cart, CartItem


SESSION_CART_KEY = "shopping_cart"


def _session_cart(request):
    stored_items = request.session.get(SESSION_CART_KEY, {})
    if not isinstance(stored_items, dict):
        return {}

    items = {}
    for product_id, quantity in stored_items.items():
        try:
            product_id = int(product_id)
            quantity = int(quantity)
        except (TypeError, ValueError):
            continue
        if product_id > 0 and quantity > 0:
            items[str(product_id)] = quantity
    return items


def _cart_payload(request):
    if request.user.is_authenticated:
        cart = Cart.objects.filter(user=request.user).first()
        stored_items = (
            list(cart.items.select_related("product")) if cart else []
        )
        lines = [
            (item.pk, item.product, item.quantity)
            for item in stored_items
        ]
    else:
        session_items = _session_cart(request)
        products = Product.objects.filter(
            pk__in=session_items
        ).select_related("category")
        lines = [
            (product.pk, product, session_items[str(product.pk)])
            for product in products
        ]

    items = []
    product_ids = []
    total = Decimal("0.00")
    count = 0
    for item_id, product, quantity in lines:
        product_ids.append(product.pk)
        line_total = product.price * quantity
        total += line_total
        count += quantity
        items.append(
            {
                "id": item_id,
                "product_id": product.pk,
                "name": product.name,
                "price": str(product.price),
                "quantity": quantity,
                "stock": product.stock,
                "is_active": product.is_active,
                "image": product.image.url if product.image else "",
                "url": product.get_absolute_url(),
                "line_total": str(line_total),
                "update_url": reverse("cart:update_cart", args=[item_id]),
                "remove_url": reverse("cart:remove_cart_item", args=[item_id]),
            }
        )

    recommendations = []
    products = (
        Product.objects.filter(is_active=True, stock__gt=0)
        .exclude(pk__in=product_ids)
        .order_by("name")[:5]
    )
    for product in products:
        recommendations.append(
            {
                "id": product.pk,
                "name": product.name,
                "price": str(product.price),
                "stock": product.stock,
                "image": product.image.url if product.image else "",
                "url": product.get_absolute_url(),
                "add_url": reverse("cart:add_to_cart", args=[product.pk]),
            }
        )

    return {
        "items": items,
        "count": count,
        "total": str(total),
        "recommendations": recommendations,
    }


def _cart_response(request, success, message, status=200):
    if request.headers.get("X-Requested-With") == "XMLHttpRequest":
        payload = _cart_payload(request)
        payload.update({"success": success, "message": message})
        return JsonResponse(payload, status=status)

    if success:
        messages.success(request, message)
    else:
        messages.error(request, message)
    return redirect("cart:cart_detail")


@require_GET
def cart_state(request):
    return JsonResponse(_cart_payload(request))


@require_POST
def add_to_cart(request, product_id):
    try:
        quantity = int(request.POST.get("quantity", 1))
    except (TypeError, ValueError):
        return _cart_response(request, False, "Enter a valid quantity.", 400)
    if quantity < 1:
        return _cart_response(
            request, False, "Quantity must be at least 1.", 400
        )

    with transaction.atomic():
        product = Product.objects.select_for_update().filter(
            pk=product_id,
            is_active=True,
        ).first()
        if product is None:
            return _cart_response(
                request, False, "This product is no longer available.", 404
            )
        if product.stock < 1:
            return _cart_response(
                request, False, "This product is out of stock.", 400
            )
        if quantity > product.stock:
            return _cart_response(
                request,
                False,
                f"Only {product.stock} item(s) are available.",
                400,
            )

        if request.user.is_authenticated:
            cart, _ = Cart.objects.select_for_update().get_or_create(
                user=request.user
            )
            item = (
                CartItem.objects.select_for_update()
                .filter(cart=cart, product=product)
                .first()
            )
            current_quantity = item.quantity if item else 0
            if current_quantity + quantity > product.stock:
                return _cart_response(
                    request,
                    False,
                    f"Only {product.stock - current_quantity} more item(s) are available.",
                    400,
                )
            if item:
                item.quantity += quantity
                item.save(update_fields=["quantity"])
            else:
                CartItem.objects.create(
                    cart=cart,
                    product=product,
                    quantity=quantity,
                )
        else:
            session_items = _session_cart(request)
            current_quantity = session_items.get(str(product.pk), 0)
            if current_quantity + quantity > product.stock:
                return _cart_response(
                    request,
                    False,
                    f"Only {product.stock - current_quantity} more item(s) are available.",
                    400,
                )
            session_items[str(product.pk)] = current_quantity + quantity
            request.session[SESSION_CART_KEY] = session_items

    return _cart_response(request, True, "Added to Cart")


@require_POST
def update_cart(request, item_id):
    try:
        quantity = int(request.POST.get("quantity", 1))
    except (TypeError, ValueError):
        return _cart_response(request, False, "Enter a valid quantity.", 400)
    if quantity < 1:
        return _cart_response(
            request, False, "Quantity must be at least 1.", 400
        )

    with transaction.atomic():
        if request.user.is_authenticated:
            item = (
                CartItem.objects.select_for_update()
                .filter(pk=item_id, cart__user=request.user)
                .select_related("product")
                .first()
            )
            if item is None:
                return _cart_response(
                    request, False, "This cart item no longer exists.", 404
                )
            product_id = item.product_id
        else:
            session_items = _session_cart(request)
            if str(item_id) not in session_items:
                return _cart_response(
                    request, False, "This cart item no longer exists.", 404
                )
            product_id = item_id

        product = Product.objects.select_for_update().filter(
            pk=product_id,
            is_active=True,
        ).first()
        if product is None:
            return _cart_response(
                request, False, "This product is no longer available.", 404
            )
        if product.stock < 1:
            return _cart_response(
                request, False, "This product is out of stock.", 400
            )
        if quantity > product.stock:
            return _cart_response(
                request,
                False,
                f"Only {product.stock} item(s) are available.",
                400,
            )

        if request.user.is_authenticated:
            item.quantity = quantity
            item.save(update_fields=["quantity"])
        else:
            session_items[str(product_id)] = quantity
            request.session[SESSION_CART_KEY] = session_items

    return _cart_response(request, True, "Cart updated")


@require_POST
def remove_cart_item(request, item_id):
    if request.user.is_authenticated:
        item = CartItem.objects.filter(
            pk=item_id,
            cart__user=request.user,
        ).first()
        if item is None:
            return _cart_response(
                request, False, "This cart item no longer exists.", 404
            )
        item.delete()
    else:
        session_items = _session_cart(request)
        if str(item_id) not in session_items:
            return _cart_response(
                request, False, "This cart item no longer exists.", 404
            )
        session_items.pop(str(item_id))
        request.session[SESSION_CART_KEY] = session_items

    return _cart_response(request, True, "Item removed from cart")


@require_POST
def clear_cart(request):
    if request.user.is_authenticated:
        CartItem.objects.filter(cart__user=request.user).delete()
    else:
        request.session.pop(SESSION_CART_KEY, None)

    return _cart_response(request, True, "Cart cleared")
