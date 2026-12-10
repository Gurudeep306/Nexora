from . import orders


def register(app):
    app.add_url_rule('/orders/<int:id>', view_func=orders.show)
