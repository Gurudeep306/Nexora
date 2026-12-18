class Rectangle:
    def __init__(self):
        self.width = 0
        self.height = 0

    def set_width(self, w):
        self.width = w

    def area(self):
        return self.width * self.height


class Square(Rectangle):
    def set_width(self, w):
        self.width = w
        self.height = w
