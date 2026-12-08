import java.util.*;
public class Main {
  public static void main(String[] args) {
    PriorityQueue<Integer> pq = new PriorityQueue<>();
    int[] xs = {5, 9, 1, 7};
    for (int x : xs) pq.add(x);
    int small = pq.poll();
    System.out.println(small);
  }
}
