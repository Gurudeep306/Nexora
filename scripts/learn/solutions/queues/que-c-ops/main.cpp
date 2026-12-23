#include <bits/stdc++.h>
using namespace std;

int main() {
    int q;
    scanf("%d", &q);
    vector<long long> a(q);
    int head = 0, tail = 0;          // the queue is a[head .. tail-1]
    string out;
    char op[10];
    while (q--) {
        scanf("%9s", op);
        if (op[0] == 'e') {           // enqueue x
            long long x;
            scanf("%lld", &x);
            a[tail++] = x;
        } else if (op[0] == 'd') {    // dequeue
            if (head == tail) out += "EMPTY\n";
            else out += to_string(a[head++]) + "\n";
        } else if (op[0] == 'f') {    // front
            out += head == tail ? "EMPTY\n" : to_string(a[head]) + "\n";
        } else {                      // size
            out += to_string(tail - head) + "\n";
        }
    }
    fputs(out.c_str(), stdout);
}
