import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        String[] t = new String(System.in.readAllBytes()).trim().split("\\s+");
        long[] cap = { Long.parseLong(t[0]), Long.parseLong(t[1]), Long.parseLong(t[2]) };
        long[] used = new long[3];
        int q = Integer.parseInt(t[3]), p = 4;
        StringBuilder sb = new StringBuilder();
        while (q-- > 0) {
            String op = t[p++];
            int k = Integer.parseInt(t[p++]) - 1;
            boolean r;
            if (op.equals("park")) { r = used[k] < cap[k]; if (r) used[k]++; }
            else { r = used[k] > 0; if (r) used[k]--; }
            sb.append(r ? "true\n" : "false\n");
        }
        System.out.print(sb);
    }
}
