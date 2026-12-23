import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        String[] t = new String(System.in.readAllBytes()).trim().split("\\s+");
        int q = Integer.parseInt(t[0]), p = 1;
        HashMap<String, Integer> cnt = new HashMap<>();
        StringBuilder sb = new StringBuilder();
        while (q-- > 0) {
            String op = t[p++];
            if (op.equals("add")) { cnt.merge(t[p++], 1, Integer::sum); continue; }
            int k = Integer.parseInt(t[p++]);
            // worst on top: smaller count first, then the later word
            PriorityQueue<String> heap = new PriorityQueue<>((a, b) ->
                !cnt.get(a).equals(cnt.get(b)) ? Integer.compare(cnt.get(a), cnt.get(b)) : b.compareTo(a));
            for (String w : cnt.keySet()) {
                heap.add(w);
                if (heap.size() > k) heap.poll();
            }
            LinkedList<String> best = new LinkedList<>();
            while (!heap.isEmpty()) best.addFirst(heap.poll());
            sb.append(best.isEmpty() ? "-" : String.join(" ", best)).append('\n');
        }
        System.out.print(sb.length() == 0 ? "NONE\n" : sb);
    }
}
