import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        String[] t = new String(System.in.readAllBytes()).trim().split("\\s+");
        int q = Integer.parseInt(t[0]), p = 1, clock = 0;
        List<List<long[]>> posts = new ArrayList<>();            // per user: {time, id}, oldest first
        List<Set<Integer>> follows = new ArrayList<>();
        for (int i = 0; i <= 500; i++) { posts.add(new ArrayList<>()); follows.add(new HashSet<>()); }
        StringBuilder sb = new StringBuilder();
        while (q-- > 0) {
            String op = t[p++];
            if (op.equals("post")) {
                int u = Integer.parseInt(t[p++]);
                posts.get(u).add(new long[]{++clock, Long.parseLong(t[p++])});
            } else if (op.equals("follow")) {
                int a = Integer.parseInt(t[p++]), b = Integer.parseInt(t[p++]);
                if (a != b) follows.get(a).add(b);
            } else if (op.equals("unfollow")) {
                int a = Integer.parseInt(t[p++]), b = Integer.parseInt(t[p++]);
                follows.get(a).remove(b);
            } else {
                int u = Integer.parseInt(t[p++]);
                // {time, user, index}: newest on top
                PriorityQueue<long[]> heap = new PriorityQueue<>((x, y) -> Long.compare(y[0], x[0]));
                List<Integer> users = new ArrayList<>(follows.get(u));
                users.add(u);
                for (int v : users) {
                    List<long[]> ps = posts.get(v);
                    if (!ps.isEmpty()) heap.add(new long[]{ps.get(ps.size() - 1)[0], v, ps.size() - 1});
                }
                int start = sb.length();
                for (int k = 0; k < 10 && !heap.isEmpty(); k++) {
                    long[] top = heap.poll();
                    int v = (int) top[1], j = (int) top[2];
                    if (sb.length() > start) sb.append(' ');
                    sb.append(posts.get(v).get(j)[1]);
                    if (j > 0) heap.add(new long[]{posts.get(v).get(j - 1)[0], v, j - 1});   // next newest from v
                }
                if (sb.length() == start) sb.append('-');
                sb.append('\n');
            }
        }
        System.out.print(sb.length() == 0 ? "NONE\n" : sb);
    }
}
