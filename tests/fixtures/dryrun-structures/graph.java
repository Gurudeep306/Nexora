import java.util.*;
public class Main {
  public static void main(String[] args) {
    int n = 5;
    List<List<Integer>> adj = new ArrayList<>();
    for (int i = 0; i < n; i++) adj.add(new ArrayList<>());
    int[][] edges = {{0,1},{0,2},{1,3},{2,4}};
    for (int[] e : edges) { adj.get(e[0]).add(e[1]); adj.get(e[1]).add(e[0]); }
    int[] dist = new int[n];
    Arrays.fill(dist, -1);
    Deque<Integer> q = new ArrayDeque<>();
    q.offer(0); dist[0] = 0;
    while (!q.isEmpty()) {
      int u = q.poll();
      for (int v : adj.get(u)) if (dist[v] == -1) { dist[v] = dist[u] + 1; q.offer(v); }
    }
    System.out.println(dist[4]);
  }
}
