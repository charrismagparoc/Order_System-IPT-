from django.db import models

class Customer(models.Model):
    customer_id = models.AutoField(primary_key=True)
    c_name      = models.CharField(max_length=100)
    c_number    = models.CharField(max_length=20)
    c_address   = models.CharField(max_length=200, blank=True, default='')
    c_email     = models.EmailField(blank=True, default='')
    c_birthday  = models.DateField(null=True, blank=True)
    c_notes     = models.TextField(blank=True, default='')

    def __str__(self): return self.c_name

class Product(models.Model):
    product_id  = models.AutoField(primary_key=True)
    p_name      = models.CharField(max_length=100)
    p_price     = models.DecimalField(max_digits=10, decimal_places=2)
    p_category  = models.CharField(max_length=50, blank=True, default='')
    p_stock     = models.IntegerField(default=0)
    p_description = models.TextField(blank=True, default='')

    def __str__(self): return self.p_name

class Order(models.Model):
    STATUS_CHOICES = [
        ('pending',    'Pending'),
        ('processing', 'Processing'),
        ('completed',  'Completed'),
        ('cancelled',  'Cancelled'),
    ]
    order_id    = models.AutoField(primary_key=True)
    customer    = models.ForeignKey(Customer, on_delete=models.CASCADE)
    order_date  = models.DateField()
    status      = models.CharField(max_length=20, choices=STATUS_CHOICES, default='pending')
    notes       = models.TextField(blank=True, default='')

    def __str__(self): return f"Order #{self.order_id}"

class OrderItem(models.Model):
    order_item_id = models.AutoField(primary_key=True)
    order         = models.ForeignKey(Order, on_delete=models.CASCADE)
    product       = models.ForeignKey(Product, on_delete=models.CASCADE)
    quantity      = models.IntegerField(default=1)

    def __str__(self): return f"Item #{self.order_item_id}"