TAX = 18


def total(order):
    return _with_tax(order.price)


def _with_tax(price):
    return price + price * TAX // 100
