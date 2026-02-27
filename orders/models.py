from django.db import models

class Customer(models.Model):
    customer_id = models.AutoField(primary_key=True)
    c_name = models.CharField(max_length=30)
    c_number = models.IntegerField()
    c_address = models.CharField(max_length=30)
    c_email = models.CharField(max_length=30)

    def __str__(self):
        return self.c_name

    class Meta:
        db_table = 'customer'


class Product(models.Model):
    product_id = models.AutoField(primary_key=True)
    p_name = models.CharField(max_length=30)
    p_price = models.DecimalField(max_digits=10, decimal_places=2)

    def __str__(self):
        return self.p_name

    class Meta:
        db_table = 'product'


class Order(models.Model):
    order_id = models.AutoField(primary_key=True)
    customer = models.ForeignKey(Customer, on_delete=models.CASCADE, related_name='orders')
    order_date = models.CharField(max_length=30)

    def __str__(self):
        return f"Order #{self.order_id} - {self.customer.c_name}"

    class Meta:
        db_table = 'order'


class OrderItem(models.Model):
    order_item_id = models.AutoField(primary_key=True)
    order = models.ForeignKey(Order, on_delete=models.CASCADE, related_name='order_items')
    product = models.ForeignKey(Product, on_delete=models.CASCADE)
    quantity = models.IntegerField()

    def __str__(self):
        return f"{self.product.p_name} (x{self.quantity})"

    class Meta:
        db_table = 'orderitem'