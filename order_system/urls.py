from django.contrib import admin
from django.urls import path, include
from django.http import HttpResponse

def home(request):
    return HttpResponse("""
        <h1>Order System API</h1>
        <ul>
            <li><a href="/api/customers/">Customers API</a></li>
            <li><a href="/api/products/">Products API</a></li>
            <li><a href="/api/orders/">Orders API</a></li>
            <li><a href="/api/orderitems/">Order Items API</a></li>
            <li><a href="/admin/">Admin Panel</a></li>
        </ul>
    """)

urlpatterns = [
    path('', home),
    path('admin/', admin.site.urls),
    path('', include('orders.urls')),
]