import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        String[] t = new String(System.in.readAllBytes()).trim().split("\\s+");
        int q = Integer.parseInt(t[0]), p = 1;
        HashMap<Long, Integer> cnt = new HashMap<>();     // number -> copies
        StringBuilder sb = new StringBuilder();
        while (q-- > 0) {
            String op = t[p++];
            long x = Long.parseLong(t[p++]);
            if (op.equals("add")) { cnt.merge(x, 1, Integer::sum); continue; }
            boolean ok = false;
            for (Map.Entry<Long, Integer> e : cnt.entrySet()) {
                long a = e.getKey(), b = x - a;
                if (cnt.containsKey(b) && (b != a || e.getValue() > 1)) { ok = true; break; }
            }
            sb.append(ok ? "true\n" : "false\n");
        }
        System.out.print(sb.length() == 0 ? "NONE\n" : sb);
    }
}
