class Order:
    rows = {1: 499}

    def __init__(self, id, price):
        self.id = id
        self.price = price

    @classmethod
    def get(cls, id):
        return cls(id, cls.rows[id])
