#include <bits/stdc++.h>
using namespace std;
int main(){
  int n = 4;
  vector<vector<pair<int,int>>> adj(n);
  adj[0] = {{1,4},{2,1}};
  adj[1] = {{3,1}};
  adj[2] = {{1,2},{3,5}};
  vector<int> dist(n, INT_MAX);
  priority_queue<pair<int,int>, vector<pair<int,int>>, greater<>> pq;
  dist[0] = 0; pq.push({0, 0});
  while (!pq.empty()) {
    auto [d, u] = pq.top(); pq.pop();
    if (d > dist[u]) continue;
    for (auto [v, w] : adj[u])
      if (d + w < dist[v]) { dist[v] = d + w; pq.push({dist[v], v}); }
  }
  cout << dist[3] << "\n";
}
