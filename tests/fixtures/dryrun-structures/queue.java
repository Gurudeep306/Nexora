import java.util.*;
public class Main {
  public static void main(String[] args) {
    Queue<Integer> q = new LinkedList<>();
    q.offer(4);
    q.offer(5);
    q.offer(6);
    int f = q.poll();
    System.out.println(f + " " + q.size());
  }
}
