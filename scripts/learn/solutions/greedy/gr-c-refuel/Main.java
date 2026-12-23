import java.io.*;
import java.util.*;

public class Main {
    static DataInputStream in = new DataInputStream(new BufferedInputStream(System.in, 1 << 16));
    static long nl() throws IOException {
        int r = in.read();
        while (r != '-' && (r < '0' || r > '9')) r = in.read();
        boolean neg = r == '-';
        if (neg) r = in.read();
        long x = 0;
        while (r >= '0' && r <= '9') { x = x * 10 + (r - '0'); r = in.read(); }
        return neg ? -x : x;
    }
    static int ni() throws IOException { return (int) nl(); }
    static String ns() throws IOException {
        int r = in.read();
        while (r != -1 && r <= ' ') r = in.read();
        StringBuilder sb = new StringBuilder();
        while (r > ' ') { sb.append((char) r); r = in.read(); }
        return sb.toString();
    }

    public static void main(String[] args) throws IOException {
        long target = nl(), fuel = nl();
        int n = ni();
        long[] pos = new long[n], add = new long[n];
        for (int k = 0; k < n; k++) { pos[k] = nl(); add[k] = nl(); }
        PriorityQueue<Long> passed = new PriorityQueue<>(Collections.reverseOrder());
        int i = 0, stops = 0;
        while (fuel < target) {
            while (i < n && pos[i] <= fuel) passed.add(add[i++]);
            if (passed.isEmpty()) { System.out.println(-1); return; }
            fuel += passed.poll();                 // stop at the richest one, after the fact
            stops++;
        }
        System.out.println(stops);
    }
}
