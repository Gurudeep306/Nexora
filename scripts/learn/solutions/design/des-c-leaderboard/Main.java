import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        String[] t = new String(System.in.readAllBytes()).trim().split("\\s+");
        int q = Integer.parseInt(t[0]), p = 1;
        HashMap<Integer, Long> score = new HashMap<>();
        StringBuilder sb = new StringBuilder();
        while (q-- > 0) {
            String op = t[p++];
            if (op.equals("add")) {
                int pl = Integer.parseInt(t[p++]);
                score.merge(pl, Long.parseLong(t[p++]), Long::sum);
            } else if (op.equals("reset")) {
                score.remove(Integer.parseInt(t[p++]));
            } else {
                int k = Integer.parseInt(t[p++]);
                PriorityQueue<Long> heap = new PriorityQueue<>();       // min-heap of the best k
                for (long s : score.values()) {
                    heap.add(s);
                    if (heap.size() > k) heap.poll();                  // drop the smallest
                }
                long sum = 0;
                for (long s : heap) sum += s;
                sb.append(sum).append('\n');
            }
        }
        System.out.print(sb.length() == 0 ? "NONE\n" : sb);
    }
}
