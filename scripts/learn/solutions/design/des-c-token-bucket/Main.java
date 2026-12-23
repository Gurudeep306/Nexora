import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        String[] t = new String(System.in.readAllBytes()).trim().split("\\s+");
        long C = Long.parseLong(t[0]), r = Long.parseLong(t[1]);
        int q = Integer.parseInt(t[2]), p = 3;
        long tokens = C, last = 0;
        StringBuilder sb = new StringBuilder();
        while (q-- > 0) {
            long time = Long.parseLong(t[p++]), c = Long.parseLong(t[p++]);
            tokens = Math.min(C, tokens + (time - last) * r);   // refill lazily, capped at C
            last = time;
            if (tokens >= c) { tokens -= c; sb.append("true\n"); }
            else sb.append("false\n");
        }
        System.out.print(sb);
    }
}
