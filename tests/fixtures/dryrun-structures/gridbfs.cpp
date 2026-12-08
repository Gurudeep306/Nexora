#include <bits/stdc++.h>
using namespace std;
int main(){
  vector<string> g = {"..#", ".#.", "..."};
  int R = 3, C = 3;
  vector<vector<int>> d(R, vector<int>(C, -1));
  queue<pair<int,int>> q;
  q.push({0, 0}); d[0][0] = 0;
  int dr[] = {1, 0}, dc[] = {0, 1};
  while (!q.empty()) {
    auto [r, c] = q.front(); q.pop();
    for (int k = 0; k < 2; k++) {
      int nr = r + dr[k], nc = c + dc[k];
      if (nr < R && nc < C && g[nr][nc] == '.' && d[nr][nc] == -1) { d[nr][nc] = d[r][c] + 1; q.push({nr, nc}); }
    }
  }
  cout << d[2][2] << "\n";
}
