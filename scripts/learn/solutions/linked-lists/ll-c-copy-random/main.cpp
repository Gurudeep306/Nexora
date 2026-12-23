#include <bits/stdc++.h>
using namespace std;

struct Node {
    long long val;
    Node *next = nullptr, *random = nullptr;
    explicit Node(long long v) : val(v) {}
};

// O(1) extra memory: weave copies in, set randoms, unweave.
Node* copyRandomList(Node* head) {
    for (Node* u = head; u; u = u->next->next) {       // pass 1: A -> A' -> B -> B' ...
        Node* c = new Node(u->val);
        c->next = u->next;
        u->next = c;
    }
    for (Node* u = head; u; u = u->next->next)         // pass 2: the copy of X is X->next
        u->next->random = u->random ? u->random->next : nullptr;
    Node dummy(0);
    Node* tail = &dummy;
    for (Node* u = head; u; u = u->next) {             // pass 3: unweave, restoring the original
        Node* c = u->next;
        u->next = c->next;
        tail->next = c;
        tail = c;
    }
    return dummy.next;
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n;
    cin >> n;
    vector<Node*> orig(n);
    for (int i = 0; i < n; i++) { long long v; cin >> v; orig[i] = new Node(v); }
    for (int i = 0; i + 1 < n; i++) orig[i]->next = orig[i + 1];
    for (int i = 0; i < n; i++) { int r; cin >> r; orig[i]->random = r < 0 ? nullptr : orig[r]; }

    Node* copy = copyRandomList(orig[0]);
    vector<Node*> cp;
    for (Node* c = copy; c; c = c->next) cp.push_back(c);

    int q;
    cin >> q;
    while (q--) { int i; long long v; cin >> i >> v; cp[i]->val = v; }

    string out;
    for (int i = 0; i < n; i++) { if (i) out += ' '; out += to_string(orig[i]->val); }
    out += '\n';
    for (int i = 0; i < n; i++) { if (i) out += ' '; out += to_string(cp[i]->val); }
    out += '\n';
    for (int i = 0; i < n; i++) {
        if (i) out += ' ';
        out += cp[i]->random ? to_string(cp[i]->random->val) : "null";
    }
    out += '\n';
    cout << out;
}
