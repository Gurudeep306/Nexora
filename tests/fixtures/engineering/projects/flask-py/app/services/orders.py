from app.models.order import Order


def find_order(id):
    return Order.get(id)
