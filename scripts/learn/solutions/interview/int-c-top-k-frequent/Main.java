import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        StreamTokenizer in = new StreamTokenizer(new BufferedInputStream(System.in));
        in.nextToken(); int n = (int) in.nval;
        in.nextToken(); int k = (int) in.nval;
        HashMap<Integer, Integer> cnt = new HashMap<>();
        for (int i = 0; i < n; i++) { in.nextToken(); cnt.merge((int) in.nval, 1, Integer::sum); }
        List<int[]> v = new ArrayList<>();
        for (Map.Entry<Integer, Integer> e : cnt.entrySet()) v.add(new int[]{e.getKey(), e.getValue()});
        v.sort((p, q) -> p[1] != q[1] ? Integer.compare(q[1], p[1]) : Integer.compare(p[0], q[0]));   // more requests, then smaller song
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < k; i++) { if (i > 0) sb.append(' '); sb.append(v.get(i)[0]); }
        System.out.println(sb);
    }
}
