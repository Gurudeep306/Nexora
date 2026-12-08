#include <bits/stdc++.h>
using namespace std;
int main(){
  vector<int> a = {1, 3, 5, 7, 9, 11};
  int target = 7, lo = 0, hi = a.size() - 1, ans = -1;
  while (lo <= hi) {
    int mid = (lo + hi) / 2;
    if (a[mid] == target) { ans = mid; break; }
    else if (a[mid] < target) lo = mid + 1;
    else hi = mid - 1;
  }
  cout << ans << "\n";
}
