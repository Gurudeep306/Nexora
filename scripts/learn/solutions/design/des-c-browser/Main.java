import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        String[] t = new String(System.in.readAllBytes()).trim().split("\\s+");
        int p = 0;
        String home = t[p++];
        int q = Integer.parseInt(t[p++]);
        String[] hist = new String[q + 1];
        hist[0] = home;
        int cur = 0, last = 0;
        StringBuilder sb = new StringBuilder();
        while (q-- > 0) {
            String op = t[p++];
            if (op.equals("visit")) {
                hist[++cur] = t[p++];
                last = cur;                       // forward history is gone
            } else {
                int k = Integer.parseInt(t[p++]);
                cur = op.equals("back") ? Math.max(0, cur - k) : Math.min(last, cur + k);
                sb.append(hist[cur]).append('\n');
            }
        }
        System.out.print(sb.length() == 0 ? "NONE\n" : sb);
    }
}
