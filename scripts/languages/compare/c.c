/* Prints "<fact>\t<result>" for every fact in compare-data.ts that a run can show. */
#include <stdbool.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

int add(int a, int b) { return a + b; }
void change(int n) { n = 9; (void)n; }
int fact(int n) { return n == 0 ? 1 : n * fact(n - 1); }
int depth(int n) { return n == 0 ? 0 : 1 + depth(n - 1); }
int cmp(const void *a, const void *b) { return *(const int *)a - *(const int *)b; }

int main(void) {
  int n;
  scanf("%d", &n);
  printf("readnum\t%d\n", n);
  printf("print\t");
  printf("Hi\n");
  {
    int x = 5;
    printf("make\t%d\n", x);
    x = 6;
    printf("change\t%d\n", x);
  }
  printf("divide\t%d\n", 7 / 2);
  printf("remainder\t%d\n", -7 % 3);
  {
    char s[] = "नमस्ते";
    printf("length\t%zu\n", strlen(s));
    char a[5] = "ab", b[] = "cd";
    printf("join\t%s\n", strcat(a, b));
    double x = 3.14159;
    printf("decimals\t");
    printf("%.2f\n", x);
  }
  {
    bool a = true, b = false;
    printf("and\t%s\n", (a && b) ? "true" : "false");
    int x = 0;
    if (x)
      printf("zero\tcounts as true\n");
    else
      printf("zero\tcounts as false\n");
  }
  {
    char first[] = "hi", second[] = "hi";
    char *a = first, *b = second;
    printf("sametext\t%s\n", (a == b) ? "true" : "false");
  }
  {
    int x = 2;
    if (x > 5) printf("chain\tfirst\n");
    else if (x > 1) printf("chain\tsecond\n");
    bool ok = true;
    printf("pick\t%d\n", ok ? 1 : 0);
    int ran = 0;
    switch (n - 41) {
      case 1:
        ran++; /* falls through */
      case 2:
        ran++;
    }
    printf("fall\t%s\n", ran == 2 ? "runs both cases" : "runs one case");
  }
  printf("count\t");
  for (int i = 0; i < 3; i++) printf(i ? " %d" : "%d", i);
  printf("\nwhile\t");
  {
    int x = 2;
    while (x > 0) { printf(x < 2 ? " %d" : "%d", x); x--; }
  }
  printf("\ndefine\t%d\n", add(2, 3));
  {
    int x = 1;
    if (n) { int x = 2; (void)x; }
    printf("shadow\t%d\n", x);
  }
  {
    int n = 1;
    change(n);
    printf("param\t%d\n", n);
  }
  printf("self\t%d\n", fact(5));
  printf("deep\t%d\n", depth(5000));
  {
    char s[] = "hello";
    s[0] = 'J';
    printf("setchar\t%s\n", s);
    int a[] = {10, 9, 1};
    qsort(a, 3, sizeof *a, cmp);
    printf("sort\t%d %d %d\n", a[0], a[1], a[2]);
  }
}
