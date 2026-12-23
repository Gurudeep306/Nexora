import java.io.*;
import java.util.*;

public class Main {
    static byte[] buf = new byte[1 << 16]; static int bl = 0, bp = 0; static InputStream is = System.in;
    static int rb() throws IOException { if (bp == bl) { bl = is.read(buf, 0, buf.length); bp = 0; if (bl <= 0) return -1; } return buf[bp++]; }
    static long nl() throws IOException { int c = rb(); while (c != '-' && (c < '0' || c > '9')) c = rb(); boolean neg = c == '-'; if (neg) c = rb(); long r = 0; while (c >= '0' && c <= '9') { r = r * 10 + c - '0'; c = rb(); } return neg ? -r : r; }
    static int ni() throws IOException { return (int) nl(); }

    public static void main(String[] args) throws IOException {
        int n = ni();
        long[] S = new long[n], E = new long[n];
        long[] order = new long[n];
        for (int i = 0; i < n; i++) { S[i] = ni(); E[i] = ni(); order[i] = S[i] << 20 | i; }
        Arrays.sort(order);                               // by start, then index
        PriorityQueue<Long> busy = new PriorityQueue<>(); // end << 20 | room
        PriorityQueue<Integer> free = new PriorityQueue<>();
        int[] room = new int[n];
        int count = 0;
        long low = (1L << 20) - 1;
        for (long key : order) {
            int i = (int) (key & low);
            while (!busy.isEmpty() && (busy.peek() >> 20) <= S[i]) free.add((int) (busy.poll() & low));
            int r = free.isEmpty() ? ++count : free.poll();
            room[i] = r;
            busy.add(E[i] << 20 | r);
        }
        StringBuilder sb = new StringBuilder().append(count).append('\n');
        for (int i = 0; i < n; i++) sb.append(room[i]).append(i + 1 < n ? ' ' : '\n');
        System.out.print(sb);
    }
}
