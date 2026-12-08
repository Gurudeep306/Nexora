#include <stdio.h>
int stack[10];
int top = -1;
void push(int x) { stack[++top] = x; }
int pop() { return stack[top--]; }
int main() {
  push(3);
  push(7);
  push(9);
  int t = pop();
  printf("%d %d\n", t, top + 1);
  return 0;
}
