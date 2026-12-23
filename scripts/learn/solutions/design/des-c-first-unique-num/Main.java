import java.io.*;
import java.util.*;

public class Main {
    static HashMap<Long, Integer> cnt = new HashMap<>();
    static LinkedHashSet<Long> uniq = new LinkedHashSet<>();   // hash set + linked list, in order

    static void add(long x) {
        int c = cnt.merge(x, 1, Integer::sum);
        if (c == 1) uniq.add(x);
        else if (c == 2) uniq.remove(x);
    }

    public static void main(String[] args) throws IOException {
        String[] t = new String(System.in.readAllBytes()).trim().split("\\s+");
        int p = 0, n = Integer.parseInt(t[p++]);
        for (int i = 0; i < n; i++) add(Long.parseLong(t[p++]));
        int q = Integer.parseInt(t[p++]);
        StringBuilder sb = new StringBuilder();
        while (q-- > 0) {
            if (t[p++].equals("add")) add(Long.parseLong(t[p++]));
            else sb.append(uniq.isEmpty() ? "-1" : uniq.iterator().next().toString()).append('\n');
        }
        System.out.print(sb.length() == 0 ? "NONE\n" : sb);
    }
}
