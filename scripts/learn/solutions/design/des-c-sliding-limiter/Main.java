import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        String[] t = new String(System.in.readAllBytes()).trim().split("\\s+");
        long k = Long.parseLong(t[0]), w = Long.parseLong(t[1]);
        int q = Integer.parseInt(t[2]), p = 3;
        HashMap<String, ArrayDeque<Long>> log = new HashMap<>();   // allowed request times per user
        StringBuilder sb = new StringBuilder();
        while (q-- > 0) {
            String u = t[p++];
            long time = Long.parseLong(t[p++]);
            ArrayDeque<Long> d = log.computeIfAbsent(u, z -> new ArrayDeque<>());
            while (!d.isEmpty() && d.peekFirst() <= time - w) d.pollFirst();   // out of the window
            if (d.size() < k) { d.addLast(time); sb.append("true\n"); }
            else sb.append("false\n");
        }
        System.out.print(sb);
    }
}
