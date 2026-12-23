import java.io.*;
import java.util.*;

public class Main {
    static final long M1 = 67108859, M2 = 67108837, B1 = 131, B2 = 137;

    public static void main(String[] args) throws IOException {
        String[] in = new String(System.in.readAllBytes()).trim().split("\\s+");
        int n = Integer.parseInt(in[0]), k = Integer.parseInt(in[1]);
        byte[] s = in[2].getBytes();
        long h1 = 0, h2 = 0, top1 = 1, top2 = 1;
        for (int i = 0; i < k; i++) {
            h1 = (h1 * B1 + s[i]) % M1;
            h2 = (h2 * B2 + s[i]) % M2;
            if (i > 0) { top1 = top1 * B1 % M1; top2 = top2 * B2 % M2; }
        }
        long[] keys = new long[n - k + 1];
        keys[0] = h1 * M2 + h2;
        for (int i = k; i < n; i++) {   // roll the window one letter right
            h1 = (((h1 - s[i - k] * top1) % M1 + M1) * B1 + s[i]) % M1;
            h2 = (((h2 - s[i - k] * top2) % M2 + M2) * B2 + s[i]) % M2;
            keys[i - k + 1] = h1 * M2 + h2;
        }
        Arrays.sort(keys);
        int distinct = 0;
        for (int i = 0; i < keys.length; i++) if (i == 0 || keys[i] != keys[i - 1]) distinct++;
        System.out.println(distinct);
    }
}
