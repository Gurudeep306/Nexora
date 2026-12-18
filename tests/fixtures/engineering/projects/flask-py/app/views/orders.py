from flask import jsonify

from ..services.orders import find_order as find
from ..services import pricing


def show(id):
    order = find(id)
    return jsonify(total=pricing.total(order))
