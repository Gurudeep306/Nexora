#include <stdio.h>
int q[10];
int front = 0, rear = 0;
int main() {
  q[rear++] = 4;
  q[rear++] = 5;
  q[rear++] = 6;
  int f = q[front++];
  printf("%d %d\n", f, rear - front);
  return 0;
}
