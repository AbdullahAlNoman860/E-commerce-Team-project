from django.shortcuts import get_object_or_404, redirect, render
from django.contrib.auth.decorators import login_required
from django.contrib import messages

from Products.models import Product
from .models import Cart, CartItem


@login_required
def add_to_cart(request, product_id):
    if request.method != "POST":
        return redirect("cart:cart_detail")

    product = get_object_or_404(
        Product,
        id=product_id,
        is_active=True
    )

    try:
        quantity = int(request.POST.get("quantity", 1))
    except (ValueError, TypeError):
        messages.error(request, "Invalid quantity.")
        return redirect("cart:cart_detail")

    if quantity < 1:
        messages.error(request, "Quantity must be at least 1.")
        return redirect("cart:cart_detail")

    cart, created = Cart.objects.get_or_create(
        user=request.user
    )

    cart_item = CartItem.objects.filter(
        cart=cart,
        product=product
    ).first()

    current_quantity = cart_item.quantity if cart_item else 0

    if current_quantity + quantity > product.stock:
        messages.error(request, "Not enough stock available.")
        return redirect("cart:cart_detail")

    if cart_item:
        cart_item.quantity += quantity
        cart_item.save()
    else:
        CartItem.objects.create(
            cart=cart,
            product=product,
            quantity=quantity
        )

    messages.success(
        request,
        "Product added to cart successfully."
    )

    return redirect("cart:cart_detail")


@login_required
def cart_detail(request):
    cart, created = Cart.objects.get_or_create(
        user=request.user
    )

    return render(
        request,
        "cart/cart.html",
        {"cart": cart}
    )


@login_required
def update_cart(request, item_id):
    if request.method == "POST":
        cart = get_object_or_404(
            Cart,
            user=request.user
        )

        item = get_object_or_404(
            CartItem,
            id=item_id,
            cart=cart
        )

        try:
            quantity = int(request.POST.get("quantity", 1))
        except (ValueError, TypeError):
            messages.error(request, "Invalid quantity.")
            return redirect("cart:cart_detail")

        if quantity < 1:
            messages.error(
                request,
                "Quantity must be at least 1."
            )
        elif quantity > item.product.stock:
            messages.error(
                request,
                "Not enough stock available."
            )
        else:
            item.quantity = quantity
            item.save()
            messages.success(
                request,
                "Cart updated successfully."
            )

    return redirect("cart:cart_detail")


@login_required
def remove_cart_item(request, item_id):
    if request.method == "POST":
        cart = get_object_or_404(
            Cart,
            user=request.user
        )

        item = get_object_or_404(
            CartItem,
            id=item_id,
            cart=cart
        )

        item.delete()

        messages.success(
            request,
            "Item removed successfully."
        )

    return redirect("cart:cart_detail")


@login_required
def clear_cart(request):
    if request.method == "POST":
        cart = get_object_or_404(
            Cart,
            user=request.user
        )

        cart.items.all().delete()

        messages.success(
            request,
            "Cart cleared successfully."
        )

    return redirect("cart:cart_detail")
