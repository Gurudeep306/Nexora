#include <bits/stdc++.h>
using namespace std;
int main(){
  int n = 5;
  vector<vector<int>> adj(n);
  int edges[4][2] = {{0,1},{0,2},{1,3},{2,4}};
  for (auto& e : edges) { adj[e[0]].push_back(e[1]); adj[e[1]].push_back(e[0]); }
  vector<int> dist(n, -1);
  queue<int> q;
  q.push(0); dist[0] = 0;
  while (!q.empty()) {
    int u = q.front(); q.pop();
    for (int v : adj[u]) if (dist[v] == -1) { dist[v] = dist[u] + 1; q.push(v); }
  }
  cout << dist[4] << "\n";
}
